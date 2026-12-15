import { Type, type Static } from "typebox";

export type ErrorDefinition = Readonly<{
  status: number;
  message: string;
  category: string;
  retryable: boolean;
}>;

export function defineErrors<
  const Registry extends Record<string, ErrorDefinition>,
>(registry: Registry): Readonly<Registry> {
  for (const definition of Object.values(registry)) Object.freeze(definition);
  return Object.freeze(registry);
}

// Codes the shared runtime can emit itself. Modules declare their own
// business codes and merge them into the generated public registry.
export const coreErrors = defineErrors({
  AUTHENTICATION_REQUIRED: {
    status: 401,
    message: "Authentication is required.",
    category: "authentication",
    retryable: false,
  },
  VALIDATION_FAILED: {
    status: 400,
    message: "The request is invalid.",
    category: "validation",
    retryable: false,
  },
  REQUEST_BODY_TOO_LARGE: {
    status: 413,
    message: "The request body exceeds the allowed size.",
    category: "validation",
    retryable: false,
  },
  UNSUPPORTED_MEDIA_TYPE: {
    status: 415,
    message: "Send the request body as application/json.",
    category: "validation",
    retryable: false,
  },
  RESOURCE_NOT_FOUND: {
    status: 404,
    message: "The resource was not found.",
    category: "not_found",
    retryable: false,
  },
  RATE_LIMITED: {
    status: 429,
    message: "Too many requests. Try again later.",
    category: "rate_limit",
    retryable: true,
  },
  INTERNAL_ERROR: {
    status: 500,
    message: "An unexpected error occurred.",
    category: "internal",
    retryable: false,
  },
  SERVICE_UNAVAILABLE: {
    status: 503,
    message: "The service is unavailable.",
    category: "availability",
    retryable: true,
  },
});

export type CoreErrorCode = keyof typeof coreErrors;
export const errorEnvelopeSchema = Type.Object(
  {
    error: Type.Object(
      {
        code: Type.String({ pattern: "^[A-Z][A-Z0-9_]*$" }),
        message: Type.String(),
        requestId: Type.String(),
        traceId: Type.Optional(Type.String()),
        errorId: Type.Optional(Type.String()),
      },
      { additionalProperties: false },
    ),
  },
  { additionalProperties: false },
);
export type ErrorEnvelope = Static<typeof errorEnvelopeSchema>;

/** Transport failures common to all operations with a JSON request body. */
export const jsonBodyErrors = [
  "VALIDATION_FAILED",
  "REQUEST_BODY_TOO_LARGE",
  "UNSUPPORTED_MEDIA_TYPE",
] as const satisfies readonly CoreErrorCode[];

export const jsonBodyResponses = {
  [coreErrors.VALIDATION_FAILED.status]: errorEnvelopeSchema,
  [coreErrors.REQUEST_BODY_TOO_LARGE.status]: errorEnvelopeSchema,
  [coreErrors.UNSUPPORTED_MEDIA_TYPE.status]: errorEnvelopeSchema,
};

/** Builds public envelopes for one registry, rejecting unregistered codes. */
export function errorResponder<
  Registry extends Record<string, ErrorDefinition>,
>(registry: Registry) {
  return (
    code: keyof Registry & string,
    requestId: string,
    traceId?: string,
    errorId?: string,
  ): { status: number; body: ErrorEnvelope } => {
    const definition = registry[code];
    if (!definition) throw new Error(`Unregistered public error ${code}`);
    return {
      status: definition.status,
      body: {
        error: {
          code,
          message: definition.message,
          requestId,
          ...(traceId ? { traceId } : {}),
          ...(errorId ? { errorId } : {}),
        },
      },
    };
  };
}

const respond = errorResponder(coreErrors);
export function publicError(
  code: CoreErrorCode,
  requestId: string,
  traceId?: string,
  errorId?: string,
): ErrorEnvelope {
  return respond(code, requestId, traceId, errorId).body;
}
