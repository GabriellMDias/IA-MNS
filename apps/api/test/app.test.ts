import { Writable } from "node:stream";
import pino from "pino";
import { Type } from "typebox";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { coreErrors } from "../src/errors.js";

function testLogger(lines: string[]) {
  return pino(
    {
      level: "info",
      redact: { paths: ["*.authorization", "*.token"], censor: "[REDACTED]" },
    },
    new Writable({
      write(chunk, _encoding, callback) {
        lines.push(String(chunk));
        callback();
      },
    }),
  );
}

describe("Fastify transport boundary", () => {
  it("rejects malformed, oversized and unsupported input without internal-error diagnostics", async () => {
    const lines: string[] = [];
    const { app } = createApp(testLogger(lines));
    let handled = false;
    app.post(
      "/test/input",
      {
        bodyLimit: 64,
        schema: {
          body: Type.Object(
            { title: Type.String() },
            { additionalProperties: false },
          ),
        },
      },
      () => {
        handled = true;
        return { ok: true };
      },
    );
    try {
      for (const [contentType, payload, status, code] of [
        [
          "application/json",
          '{"title":"private-input"',
          400,
          "VALIDATION_FAILED",
        ],
        ["application/json", "", 400, "VALIDATION_FAILED"],
        ["application/json", "{}", 400, "VALIDATION_FAILED"],
        ["application/json", '{"title":7}', 400, "VALIDATION_FAILED"],
        [
          "application/json",
          '{"title":"private-input","extra":true}',
          400,
          "VALIDATION_FAILED",
        ],
        [
          "application/json",
          JSON.stringify({ title: "private-input".repeat(10) }),
          413,
          "REQUEST_BODY_TOO_LARGE",
        ],
        ["application/xml", "<private-input/>", 415, "UNSUPPORTED_MEDIA_TYPE"],
        ["text/plain", "private-input", 415, "UNSUPPORTED_MEDIA_TYPE"],
      ] as const) {
        const reply = await app.inject({
          method: "POST",
          url: "/test/input",
          headers: { "content-type": contentType },
          payload,
        });
        expect(reply.statusCode).toBe(status);
        expect(reply.json()).toEqual({
          error: {
            code,
            requestId: reply.headers["x-request-id"],
            message: coreErrors[code].message,
          },
        });
        expect(reply.body).not.toContain("private-input");
      }
      expect(handled).toBe(false);
      expect(lines.join("")).not.toMatch(
        /private-input|unhandled_request_error/,
      );
    } finally {
      await app.close();
    }
  });

  it("converts textual parameters without coercing or dropping JSON fields", async () => {
    const { app } = createApp(testLogger([]));
    app.post(
      "/test/params/:page",
      {
        schema: {
          params: Type.Object({ page: Type.Integer() }),
          querystring: Type.Object(
            { limit: Type.Integer() },
            { additionalProperties: false },
          ),
          headers: Type.Object({ "x-page": Type.Integer() }),
          body: Type.Object({
            data: Type.Object(
              { count: Type.Integer() },
              { additionalProperties: false },
            ),
          }),
        },
      },
      (request) => ({
        page: request.params.page,
        limit: request.query.limit,
        header: request.headers["x-page"],
        count: request.body.data.count,
      }),
    );
    const post = (data: object, query = "limit=2") =>
      app.inject({
        method: "POST",
        url: `/test/params/3?${query}`,
        headers: { "x-page": "4" },
        payload: { data },
      });
    try {
      expect((await post({ count: 1 })).json()).toEqual({
        page: 3,
        limit: 2,
        header: 4,
        count: 1,
      });
      expect((await post({ count: "1" })).statusCode).toBe(400);
      expect((await post({ count: 1, extra: true })).statusCode).toBe(400);
      expect((await post({ count: 1 }, "limit=1.4")).statusCode).toBe(400);
      expect((await post({ count: 1 }, "limit=2&extra=true")).statusCode).toBe(
        400,
      );
    } finally {
      await app.close();
    }
  });

  it("returns unavailable when draining starts during a successful readiness probe", async () => {
    const started = Promise.withResolvers<void>();
    const checked = Promise.withResolvers<boolean>();
    const { app, lifecycle } = createApp(testLogger([]), undefined, {
      checkReady: () => {
        started.resolve();
        return checked.promise;
      },
    });
    lifecycle.markReady();
    try {
      const pending = app.inject({ method: "GET", url: "/health/ready" });
      await started.promise;
      lifecycle.beginDrain();
      checked.resolve(true);
      const reply = await pending;
      expect(reply.statusCode).toBe(503);
      expect(reply.json()).toEqual({ status: "unavailable" });
    } finally {
      await app.close();
    }
  });

  it("uses TypeBox request validation and response serialization", async () => {
    const { app, lifecycle } = createApp(testLogger([]));
    app.post(
      "/test/echo",
      {
        schema: {
          body: Type.Object(
            { value: Type.Integer() },
            { additionalProperties: false },
          ),
          response: {
            200: Type.Object(
              { value: Type.Integer() },
              { additionalProperties: false },
            ),
          },
        },
      },
      (request) => ({
        value: request.body.value,
        ignored: "never serialize",
      }),
    );
    lifecycle.markReady();
    const invalid = await app.inject({
      method: "POST",
      url: "/test/echo",
      payload: { value: "bad" },
    });
    expect(invalid.statusCode).toBe(400);
    const invalidBody = invalid.json<{
      error: { code: string; requestId: string };
    }>();
    expect(invalidBody.error.code).toBe("VALIDATION_FAILED");
    expect(invalidBody.error.requestId).toBe(invalid.headers["x-request-id"]);
    const valid = await app.inject({
      method: "POST",
      url: "/test/echo",
      payload: { value: 7 },
    });
    expect(valid.json()).toEqual({ value: 7 });
    await app.close();
  });

  it("keeps concurrent request identifiers isolated and ignores inbound identifiers", async () => {
    const { app, lifecycle } = createApp(testLogger([]));
    app.get("/test/id", async (request) => {
      await new Promise((resolve) => setTimeout(resolve, Math.random() * 10));
      return { id: request.id };
    });
    lifecycle.markReady();
    const responses = await Promise.all(
      Array.from({ length: 20 }, (_, i) =>
        app.inject({
          url: "/test/id",
          headers: { "x-request-id": `attacker-${i}` },
        }),
      ),
    );
    const ids = responses.map((response) => response.json<{ id: string }>().id);
    expect(new Set(ids).size).toBe(20);
    responses.forEach((response, index) => {
      expect(response.headers["x-request-id"]).toBe(ids[index]);
      expect(ids[index]).toMatch(/^req_[0-9a-f-]+$/);
    });
    await app.close();
  });

  it("returns safe health and error responses with one unexpected-error diagnostic", async () => {
    const lines: string[] = [];
    const { app, lifecycle } = createApp(testLogger(lines));
    app.get("/test/fail", () => {
      throw new Error("secret-password=do-not-leak");
    });
    const before = await app.inject("/health/ready");
    expect(before.statusCode).toBe(503);
    expect(before.json()).toEqual({ status: "unavailable" });
    lifecycle.markReady();
    expect((await app.inject("/health/startup")).json()).toEqual({
      status: "ok",
    });
    expect((await app.inject("/health/live")).json()).toEqual({ status: "ok" });
    expect((await app.inject("/health/ready")).json()).toEqual({
      status: "ok",
    });
    const error = await app.inject("/test/fail");
    expect(error.statusCode).toBe(500);
    const errorBody = error.json<{
      error: { code: string; requestId: string; errorId: string };
    }>();
    expect(errorBody.error).toMatchObject({
      code: "INTERNAL_ERROR",
      requestId: error.headers["x-request-id"],
    });
    expect(errorBody.error.errorId).toMatch(/^err_/);
    expect(JSON.stringify(error.json())).not.toContain("secret-password");
    expect(lines.join("")).not.toContain("secret-password");
    expect(
      lines.filter((line) => line.includes("unhandled_request_error")),
    ).toHaveLength(1);
    const missing = await app.inject("/missing");
    expect(missing.json<{ error: { code: string } }>().error.code).toBe(
      "RESOURCE_NOT_FOUND",
    );
    lifecycle.beginDrain();
    expect((await app.inject("/health/ready")).statusCode).toBe(503);
    expect((await app.inject("/health/live")).statusCode).toBe(200);
    expect((await app.inject("/test/fail")).statusCode).toBe(503);
    await app.close();
  });
});
