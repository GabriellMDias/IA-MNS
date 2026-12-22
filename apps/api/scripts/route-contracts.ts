import { isDeepStrictEqual } from "node:util";
import pino from "pino";
import { createApp } from "../src/app.js";
import type { ServerConfig } from "../src/config.js";
import type { Database } from "../src/database.js";
import {
  activateModules,
  requiresBearer,
  type ApiModule,
} from "../src/module.js";

// Compare the wire representation, without TypeBox symbols or Fastify's
// internal schema metadata. Snapshot declarations before module registration.
function wireSchema(schema: unknown): unknown {
  return schema === undefined ? undefined : JSON.parse(JSON.stringify(schema));
}

/** Check the actual Fastify registrations used by the public operation list. */
export async function assertModuleRoutes(
  modules: readonly ApiModule[],
  database: Database,
  config?: ServerConfig,
): Promise<void> {
  const operations = modules.flatMap((module) =>
    module.operations.map((operation) => ({
      operation,
      authenticated: requiresBearer(module, operation),
      schema: wireSchema(operation.schema),
    })),
  );
  const active = activateModules(
    modules,
    {
      ...(config ? { config } : {}),
      database,
      verifier: { verify: () => Promise.resolve(null) },
    },
    "production",
  );
  const { app, lifecycle } = createApp(pino({ level: "silent" }));
  try {
    // Health routes are already mounted. Capture synchronous registrations and
    // registrations made later by encapsulated plugins during app.ready().
    const routes = new Map<string, { schema: unknown; handler: unknown }>();
    const inspectRegistrations: Array<() => void> = [];
    app.addHook("onRoute", (route) => {
      // Exercise authentication hooks and request validation without invoking
      // a business handler, even if a new module forgot its access checks.
      const handler = route.handler;
      const probeHandler: typeof handler = async (_request, reply) =>
        reply.code(204).send();
      route.handler = probeHandler;
      // Child onRoute hooks run after this hook. Inspect their final options
      // and verify every inert handler before sending the first request.
      inspectRegistrations.push(() => {
        const methods = Array.isArray(route.method)
          ? route.method
          : [route.method];
        for (const method of methods) {
          const key = `${method} ${route.url}`;
          if (route.handler !== probeHandler)
            throw new Error(`Probe handler replaced: ${key}`);
          if (
            method === "HEAD" &&
            routes.get(`GET ${route.url}`)?.handler === handler
          )
            continue;
          if (routes.has(key))
            throw new Error(`Duplicate module route: ${key}`);
          routes.set(key, { schema: wireSchema(route.schema), handler });
        }
      });
    });
    for (const module of active) module.register(app);
    await app.ready();
    for (const inspect of inspectRegistrations) inspect();
    lifecycle.markReady();
    for (const { operation, schema } of operations) {
      const key = `${operation.method} ${operation.url}`;
      const route = routes.get(key);
      if (!route) throw new Error(`Declared operation has no route: ${key}`);
      if (!isDeepStrictEqual(route.schema, schema))
        throw new Error(`Route schema differs from operation: ${key}`);
      routes.delete(key);
    }
    if (routes.size)
      throw new Error(
        `Undeclared module routes: ${[...routes.keys()].join(", ")}`,
      );

    for (const [index, { operation, authenticated }] of operations.entries()) {
      const probe = await app.inject({
        // One loopback address per operation keeps per-IP quotas independent.
        remoteAddress: `127.0.${Math.floor(index / 254)}.${1 + (index % 254)}`,
        method: operation.method,
        url: operation.url.replace(
          /:[A-Za-z][A-Za-z0-9_]*/g,
          "00000000-0000-4000-8000-000000000001",
        ),
        ...(operation.schema.body || operation.schema.manualInput?.body
          ? { payload: {} }
          : {}),
      });
      // Protected routes must reject missing identity before validating
      // fields. Public schemas may reject the deliberately minimal input.
      const code =
        probe.statusCode === 401 || probe.statusCode === 400
          ? probe.json<{ error?: { code?: string } }>().error?.code
          : undefined;
      const expected = authenticated
        ? operation.schema.response[401] &&
          probe.statusCode === 401 &&
          code === "AUTHENTICATION_REQUIRED"
        : probe.statusCode === 204 ||
          (probe.statusCode === 400 && code === "VALIDATION_FAILED");
      if (!expected)
        throw new Error(
          `Anonymous access differs from contract: ${operation.operationId}`,
        );
    }
  } finally {
    await app.close();
  }
}
