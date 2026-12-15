import { randomUUID } from "node:crypto";
import Fastify, { errorCodes, LogController } from "fastify";
import AjvCompiler from "@fastify/ajv-compiler";
import type { TypeBoxTypeProvider } from "@fastify/type-provider-typebox";
import type { Logger } from "pino";
import { coreErrors, publicError, type CoreErrorCode } from "./errors.js";
import { Lifecycle, withDeadline } from "./lifecycle.js";
import { healthOperations } from "./health-contracts.js";
import { currentTraceId } from "./request-context.js";
import { AuthenticationUnavailableError } from "./authentication.js";
import { errorDiagnostics } from "./error-diagnostics.js";
import type { RegisteredModule } from "./module.js";

class SafeLogController extends LogController {
  constructor() {
    super({ disableRequestLogging: true, requestIdLogLabel: "request_id" });
  }
}

function failureCode(error: unknown): CoreErrorCode {
  if (error instanceof AuthenticationUnavailableError)
    return "SERVICE_UNAVAILABLE";
  if (error instanceof errorCodes.FST_ERR_CTP_BODY_TOO_LARGE)
    return "REQUEST_BODY_TOO_LARGE";
  if (error instanceof errorCodes.FST_ERR_CTP_INVALID_MEDIA_TYPE)
    return "UNSUPPORTED_MEDIA_TYPE";
  if (
    error instanceof errorCodes.FST_ERR_CTP_INVALID_JSON_BODY ||
    error instanceof errorCodes.FST_ERR_CTP_EMPTY_JSON_BODY ||
    error instanceof errorCodes.FST_ERR_CTP_INVALID_CONTENT_LENGTH ||
    (error instanceof Error &&
      "validation" in error &&
      "code" in error &&
      error.code === "FST_ERR_VALIDATION")
  )
    return "VALIDATION_FAILED";
  if (
    error instanceof Error &&
    "statusCode" in error &&
    error.statusCode === 429
  )
    return "RATE_LIMITED";
  return "INTERNAL_ERROR";
}

export function createApp(
  logger: Logger,
  lifecycle = new Lifecycle(),
  options: {
    modules?: readonly RegisteredModule[];
    /** Readiness of configured dependencies, such as the database. */
    checkReady?: () => Promise<boolean>;
  } = {},
) {
  const app = Fastify({
    loggerInstance: logger,
    logController: new SafeLogController(),
    genReqId: () => `req_${randomUUID()}`,
    requestTimeout: 30_000,
    connectionTimeout: 10_000,
  }).withTypeProvider<TypeBoxTypeProvider>();

  // JSON already carries types. Only parameters, query and headers need
  // Fastify's normal conversion from their textual wire representation.
  app.removeContentTypeParser("text/plain");
  const buildValidator = AjvCompiler();
  const json = buildValidator(
    {},
    {
      customOptions: {
        coerceTypes: false,
        removeAdditional: false,
        useDefaults: false,
      },
    },
  );
  const text = buildValidator(
    {},
    {
      customOptions: { removeAdditional: false },
    },
  );
  app.setValidatorCompiler((part) =>
    (part.httpPart === "body" ? json : text)(part),
  );

  app.addHook("onRequest", async (request, reply) => {
    reply.header("x-request-id", request.id);
    if (
      (lifecycle.phase === "draining" || lifecycle.phase === "stopped") &&
      !request.url.startsWith("/health/")
    ) {
      reply
        .code(503)
        .send(publicError("SERVICE_UNAVAILABLE", request.id, currentTraceId()));
    }
  });

  app.addHook("onResponse", async (request, reply) => {
    if (
      reply.statusCode < 400 &&
      healthOperations.some(
        (operation) => operation.url === request.routeOptions.url,
      )
    )
      return;
    // Never log URL, headers, bodies, or arbitrary errors here.
    request.log.info(
      {
        statusCode: reply.statusCode,
      },
      "http_request",
    );
  });

  app.setErrorHandler((error, request, reply) => {
    const code = failureCode(error);
    const authenticationUnavailable = code === "SERVICE_UNAVAILABLE";
    const errorId =
      code === "INTERNAL_ERROR" || authenticationUnavailable
        ? `err_${randomUUID()}`
        : undefined;
    if (errorId) {
      request.log.error(
        {
          errorId,
          diagnostic: errorDiagnostics(error),
        },
        authenticationUnavailable
          ? "authentication_unavailable"
          : "unhandled_request_error",
      );
    }
    reply
      .code(coreErrors[code].status)
      .send(publicError(code, request.id, currentTraceId(), errorId));
  });

  app.setNotFoundHandler((request, reply) => {
    reply
      .code(404)
      .send(publicError("RESOURCE_NOT_FOUND", request.id, currentTraceId()));
  });

  app.get(
    healthOperations[0].url,
    { schema: healthOperations[0].schema },
    async (_request, reply) => {
      if (!lifecycle.startupOk) reply.code(503);
      return { status: lifecycle.startupOk ? "ok" : "unavailable" } as const;
    },
  );
  app.get(
    healthOperations[1].url,
    { schema: healthOperations[1].schema },
    async (_request, reply) => {
      if (!lifecycle.live) reply.code(503);
      return { status: lifecycle.live ? "ok" : "unavailable" } as const;
    },
  );
  app.get(
    healthOperations[2].url,
    { schema: healthOperations[2].schema },
    async (_request, reply) => {
      let ready = lifecycle.ready;
      if (ready && options.checkReady) {
        try {
          await withDeadline(
            options.checkReady().then((value) => {
              ready = value;
            }),
            500,
          );
        } catch {
          ready = false;
        }
      }
      // Shutdown can begin while a dependency probe is in flight.
      ready = ready && lifecycle.ready;
      if (!ready) reply.code(503);
      return { status: ready ? "ok" : "unavailable" } as const;
    },
  );
  for (const module of options.modules ?? []) module.register(app);
  return { app, lifecycle };
}
