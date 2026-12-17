import { describe, expect, it, vi } from "vitest";
import rateLimit from "@fastify/rate-limit";
import pino from "pino";
import { Type } from "typebox";
import { generateOpenApi } from "../scripts/openapi.js";
import { assertModuleRoutes } from "../scripts/route-contracts.js";
import { createApp } from "../src/app.js";
import type { AccessTokenVerifier } from "../src/authentication.js";
import type { Database } from "../src/database.js";
import { publicErrorRegistry } from "../src/error-registry.js";
import { coreErrors, errorEnvelopeSchema } from "../src/errors.js";
import {
  activateModules,
  type ApiModule,
  type ApiOperation,
} from "../src/module.js";

const example: ApiOperation = {
  method: "GET",
  url: "/example",
  operationId: "getExample",
  description: "Read the example.",
  schema: {
    headers: Type.Object({ "x-optional": Type.Optional(Type.String()) }),
    response: { 200: Type.Object({ ok: Type.Boolean() }) },
  },
};

function exampleModule(overrides: Partial<ApiModule> = {}): ApiModule {
  return {
    name: "example",
    tag: "Example",
    requires: ["database"],
    operations: [example],
    errors: {
      EXAMPLE_CONFLICT: {
        status: 409,
        message: "Example conflict.",
        category: "conflict",
        retryable: false,
      },
    },
    activate: () => ({
      name: "example",
      register: (app) => {
        app.get(example.url, { schema: example.schema }, () =>
          Promise.resolve({ ok: true }),
        );
      },
    }),
    ...overrides,
  };
}

describe("API module composition", () => {
  const database = {} as Database;
  const verifier: AccessTokenVerifier = { verify: () => Promise.resolve(null) };

  it("activates a module only when its requirements are configured", () => {
    const activate = vi.fn(exampleModule().activate);
    const module = exampleModule({ activate });
    expect(activateModules([module], {}, "development")).toEqual([]);
    expect(activate).not.toHaveBeenCalled();
    expect(activateModules([module], { database }, "test")).toHaveLength(1);
    expect(activate).toHaveBeenCalledWith({ database });
  });

  it("refuses production startup when a composed module is unconfigured", () => {
    const module = exampleModule({ requires: ["database", "authentication"] });
    expect(() => activateModules([module], { database }, "production")).toThrow(
      "Invalid API configuration: example requires authentication",
    );
    expect(
      activateModules([module], { database, verifier }, "production"),
    ).toHaveLength(1);
    expect(activateModules([], {}, "production")).toEqual([]);
  });

  it("mounts active module routes beside the shared health routes", async () => {
    const [active] = activateModules([exampleModule()], { database }, "test");
    const { app, lifecycle } = createApp(pino({ level: "silent" }), undefined, {
      modules: [active],
    });
    lifecycle.markReady();
    try {
      expect((await app.inject({ url: "/example" })).json()).toEqual({
        ok: true,
      });
      expect((await app.inject({ url: "/health/ready" })).statusCode).toBe(200);
    } finally {
      await app.close();
    }
  });

  it("checks modules with automatic HEAD routes and preserves optional header semantics", async () => {
    const module = exampleModule();
    await assertModuleRoutes([module], database);
    await assertModuleRoutes([], database);
    const schema = {
      ...example.schema,
      headers: Type.Object({
        "x-required": Type.String(),
        "x-optional": Type.Optional(Type.String()),
      }),
    };
    const openapi = JSON.parse(
      await generateOpenApi([
        exampleModule({ operations: [{ ...example, schema }] }),
      ]),
    ) as { paths: { "/example": { get: { parameters: unknown[] } } } };
    expect(openapi.paths["/example"].get.parameters).toEqual([
      {
        in: "header",
        name: "x-required",
        required: true,
        schema: { type: "string" },
      },
      {
        in: "header",
        name: "x-optional",
        required: false,
        schema: { type: "string" },
      },
    ]);
  });

  it("detects undeclared, missing, misrouted and divergent operations independently of generated files", async () => {
    const check = (operations: readonly ApiOperation[]) =>
      assertModuleRoutes([exampleModule({ operations })], database);
    await expect(check([])).rejects.toThrow(
      "Undeclared module routes: GET /example",
    );
    await expect(check([{ ...example, url: "/elsewhere" }])).rejects.toThrow(
      "Declared operation has no route: GET /elsewhere",
    );
    await expect(check([{ ...example, method: "POST" }])).rejects.toThrow(
      "Declared operation has no route: POST /example",
    );
    await expect(
      check([{ ...example, schema: { response: { 200: Type.String() } } }]),
    ).rejects.toThrow("Route schema differs from operation: GET /example");
  });

  it("tests anonymous access in real hooks without invoking product handlers", async () => {
    const handler = vi.fn(() => Promise.resolve({ ok: true }));
    const protectedSchema = {
      ...example.schema,
      response: { ...example.schema.response, 401: errorEnvelopeSchema },
    };
    const module = (declared: boolean, protectedRoute: boolean) =>
      exampleModule({
        requires: declared ? ["authentication"] : [],
        operations: [{ ...example, schema: protectedSchema }],
        activate: () => ({
          name: "example",
          register(app) {
            void app.register((plugin, _options, done) => {
              if (protectedRoute)
                plugin.addHook("preValidation", async (request, reply) => {
                  return reply.code(401).send({
                    error: {
                      requestId: request.id,
                      code: "AUTHENTICATION_REQUIRED",
                      message: "Sign in.",
                    },
                  });
                });
              plugin.get(example.url, { schema: protectedSchema }, handler);
              done();
            });
          },
        }),
      });
    await assertModuleRoutes([module(true, true)], database);
    const mixed = (protectedRoute: boolean): ApiModule => ({
      ...module(false, protectedRoute),
      operations: [
        { ...example, schema: protectedSchema, authentication: "bearer" },
      ],
    });
    await assertModuleRoutes([mixed(true)], database);
    await expect(assertModuleRoutes([mixed(false)], database)).rejects.toThrow(
      "Anonymous access differs",
    );
    await expect(
      assertModuleRoutes([module(true, false)], database),
    ).rejects.toThrow("Anonymous access differs");
    await expect(
      assertModuleRoutes([module(false, true)], database),
    ).rejects.toThrow("Anonymous access differs");
    expect(handler).not.toHaveBeenCalled();
  });

  it("keeps anonymous probes independent under a shared one-request IP limit", async () => {
    const operations = [
      example,
      { ...example, url: "/another", operationId: "getAnother" },
    ];
    const handler = vi.fn(() => Promise.resolve({ ok: true }));
    const module = exampleModule({
      operations,
      activate: () => ({
        name: "example",
        register(app) {
          void app.register(async (plugin) => {
            await plugin.register(rateLimit, { max: 1, timeWindow: 60_000 });
            for (const { url, schema } of operations)
              plugin.get(url, { schema }, handler);
          });
        },
      }),
    });
    await assertModuleRoutes([module], database);
    expect(handler).not.toHaveBeenCalled();
  });

  it("checks the final schema and rejects replacement handlers before any probe runs", async () => {
    const original = vi.fn(() => Promise.resolve({ ok: true }));
    const replacement = vi.fn(() => Promise.resolve({ ok: false }));
    const module = (change: "schema" | "handler") =>
      exampleModule({
        activate: () => ({
          name: "example",
          register(app) {
            void app.register((plugin, _options, done) => {
              plugin.addHook("onRoute", (route) => {
                if (route.method !== "GET") return;
                if (change === "schema")
                  route.schema = { response: { 200: Type.String() } };
                else route.handler = replacement;
              });
              plugin.get(example.url, { schema: example.schema }, original);
              done();
            });
          },
        }),
      });
    await expect(
      assertModuleRoutes([module("schema")], database),
    ).rejects.toThrow("Route schema differs from operation: GET /example");
    await expect(
      assertModuleRoutes([module("handler")], database),
    ).rejects.toThrow("Probe handler replaced: GET /example");
    expect(original).not.toHaveBeenCalled();
    expect(replacement).not.toHaveBeenCalled();
  });

  it("merges module errors into one public registry without redefinition", () => {
    const registry = publicErrorRegistry([exampleModule()]);
    expect(Object.keys(registry)).toEqual([
      ...Object.keys(coreErrors),
      "EXAMPLE_CONFLICT",
    ]);
    expect(publicErrorRegistry([])).toEqual(coreErrors);
    expect(() =>
      publicErrorRegistry([
        exampleModule({
          errors: {
            VALIDATION_FAILED: {
              status: 422,
              message: "Different meaning.",
              category: "validation",
              retryable: false,
            },
          },
        }),
      ]),
    ).toThrow("Module example redefines public error VALIDATION_FAILED");
  });

  it("rejects a duplicated public code even when the definitions are identical", () => {
    // Redeclaring a shared code verbatim still gives it a second owner.
    expect(() =>
      publicErrorRegistry([
        exampleModule({
          errors: { VALIDATION_FAILED: coreErrors.VALIDATION_FAILED },
        }),
      ]),
    ).toThrow(
      "Module example redefines public error VALIDATION_FAILED, already defined by the shared runtime",
    );
    // Two modules may not share a code, identical or not.
    const first = exampleModule();
    const second = exampleModule({ name: "second" });
    expect(first.errors).toEqual(second.errors);
    expect(() => publicErrorRegistry([first, second])).toThrow(
      "Module second redefines public error EXAMPLE_CONFLICT, already defined by module example",
    );
    expect(() =>
      publicErrorRegistry([
        first,
        exampleModule({
          name: "third",
          errors: {
            EXAMPLE_CONFLICT: {
              ...first.errors.EXAMPLE_CONFLICT,
              message: "Different meaning.",
            },
          },
        }),
      ]),
    ).toThrow(
      "Module third redefines public error EXAMPLE_CONFLICT, already defined by module example",
    );
  });
});
