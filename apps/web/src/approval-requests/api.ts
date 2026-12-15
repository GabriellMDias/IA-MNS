import type { paths } from "@orion/sdk";
import { apiClient, unwrap } from "../api-client.js";

export type ApprovalRequest =
  paths["/approval-requests/{id}"]["get"]["responses"][200]["content"]["application/json"];
export type ApprovalPage =
  paths["/approval-requests"]["get"]["responses"][200]["content"]["application/json"];
export type Scope = "mine" | "reviewable";

// Stable codes this module publishes beyond the shared runtime's codes.
const approvalCodes: ReadonlySet<string> = new Set([
  "PERMISSION_DENIED",
  "APPROVAL_REQUEST_INVALID_STATE",
  "RESOURCE_VERSION_CONFLICT",
  "IDEMPOTENCY_KEY_REUSED",
]);

export const approvalMessages: Readonly<Record<string, string>> = {
  PERMISSION_DENIED: "You do not have permission for this action.",
  RESOURCE_VERSION_CONFLICT:
    "This request changed. Reload it before trying again.",
  APPROVAL_REQUEST_INVALID_STATE:
    "This action is no longer allowed in the current state.",
};

function approvalUnwrap<T>(result: Parameters<typeof unwrap<T>>[0]): T {
  return unwrap(result, approvalCodes);
}

// Only rejections declared for POST /approval-requests settle a first attempt.
const creationRejections = new Map<number, string>([
  [400, "VALIDATION_FAILED"],
  [401, "AUTHENTICATION_REQUIRED"],
  [409, "IDEMPOTENCY_KEY_REUSED"],
  [413, "REQUEST_BODY_TOO_LARGE"],
  [415, "UNSUPPORTED_MEDIA_TYPE"],
  [429, "RATE_LIMITED"],
]);
const requestIdPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function approvalApi(token: string) {
  const client = apiClient(token);
  return {
    async list(scope: Scope, cursor?: string) {
      return approvalUnwrap<ApprovalPage>(
        await client.GET("/approval-requests", {
          params: { query: { scope, ...(cursor ? { cursor } : {}) } },
        }),
      );
    },
    async get(id: string) {
      return approvalUnwrap<ApprovalRequest>(
        await client.GET("/approval-requests/{id}", {
          params: { path: { id } },
        }),
      );
    },
    async create(title: string, description: string | null, key: string) {
      const result = await client.POST("/approval-requests", {
        params: { header: { "idempotency-key": key } },
        body: { title, description },
      });
      const { data, response } = result;
      if (
        response.status === 201 &&
        typeof data?.id === "string" &&
        requestIdPattern.test(data.id)
      )
        return data;

      const detail = result.error?.error;
      if (
        typeof detail?.code === "string" &&
        creationRejections.get(response.status) === detail.code &&
        typeof detail.message === "string" &&
        typeof detail.requestId === "string" &&
        detail.requestId.trim()
      )
        return approvalUnwrap<ApprovalRequest>(result);

      // Even a successful HTTP status can hide a truncated reply after commit.
      throw new Error("The response did not confirm creation or rejection.");
    },
    async edit(
      id: string,
      expectedVersion: number,
      title: string,
      description: string | null,
    ) {
      return approvalUnwrap<ApprovalRequest>(
        await client.PUT("/approval-requests/{id}/draft", {
          params: { path: { id } },
          body: { expectedVersion, title, description },
        }),
      );
    },
    async submit(id: string, expectedVersion: number) {
      return approvalUnwrap<ApprovalRequest>(
        await client.POST("/approval-requests/{id}/submit", {
          params: { path: { id } },
          body: { expectedVersion },
        }),
      );
    },
    async approve(id: string, expectedVersion: number) {
      return approvalUnwrap<ApprovalRequest>(
        await client.POST("/approval-requests/{id}/approve", {
          params: { path: { id } },
          body: { expectedVersion },
        }),
      );
    },
    async reject(id: string, expectedVersion: number, reason: string) {
      return approvalUnwrap<ApprovalRequest>(
        await client.POST("/approval-requests/{id}/reject", {
          params: { path: { id } },
          body: { expectedVersion, reason },
        }),
      );
    },
    async cancel(id: string, expectedVersion: number) {
      return approvalUnwrap<ApprovalRequest>(
        await client.POST("/approval-requests/{id}/cancel", {
          params: { path: { id } },
          body: { expectedVersion },
        }),
      );
    },
  };
}
