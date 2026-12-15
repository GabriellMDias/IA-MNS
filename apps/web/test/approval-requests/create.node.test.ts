import { afterEach, describe, expect, it, vi } from "vitest";
import { failureMessage, isUnknownWriteOutcome } from "../../src/api-client.js";
import { approvalApi } from "../../src/approval-requests/api.js";

// Node's Request constructor needs an absolute URL. Exercise the real SDK
// against a stubbed transport, including its empty-body handling.
vi.mock("../../src/config.js", () => ({
  loadClientConfig: () => ({ apiBaseUrl: "https://example.invalid/api" }),
}));

afterEach(() => vi.unstubAllGlobals());

async function creationFailure(response: Response) {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response));
  try {
    await approvalApi("synthetic").create("Example", null, "attempt");
  } catch (error) {
    return error;
  }
  throw new Error("The response incorrectly confirmed creation.");
}

function rejection(code: string) {
  return { error: { code, message: "Rejected.", requestId: "req-test" } };
}

describe("creation outcome", () => {
  it.each([
    [201, undefined],
    [204, undefined],
    [201, null],
    [201, {}],
    [201, { id: "not-a-uuid" }],
    [201, { id: 123 }],
    [200, { id: "6891ab08-a72d-4a0e-9a56-882dd82844da" }],
    [400, { error: { code: "VALIDATION_FAILED" } }],
    [408, rejection("VALIDATION_FAILED")],
    [409, rejection("RESOURCE_VERSION_CONFLICT")],
    [429, rejection("UNKNOWN_REJECTION")],
    [503, rejection("SERVICE_UNAVAILABLE")],
  ] as const)("preserves the attempt for %i with %j", async (status, body) => {
    const error = await creationFailure(
      body === undefined
        ? new Response(null, { status, headers: { "Content-Length": "0" } })
        : Response.json(body, { status }),
    );
    expect(isUnknownWriteOutcome(error)).toBe(true);
    expect(failureMessage(error, "create")).toContain("same idempotency key");
  });

  it.each([
    [400, "VALIDATION_FAILED"],
    [401, "AUTHENTICATION_REQUIRED"],
    [409, "IDEMPOTENCY_KEY_REUSED"],
    [413, "REQUEST_BODY_TOO_LARGE"],
    [415, "UNSUPPORTED_MEDIA_TYPE"],
    [429, "RATE_LIMITED"],
  ] as const)("recognizes %i %s as a rejection", async (status, code) => {
    const error = await creationFailure(
      Response.json(rejection(code), { status }),
    );
    expect(isUnknownWriteOutcome(error)).toBe(false);
    expect(error).toMatchObject({ status, code, requestId: "req-test" });
  });
});
