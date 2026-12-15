import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures.ts";
import type { ApprovalRequestsStack } from "./stack.ts";
import { expectNoStoredUserData } from "../storage.ts";

let stack: ApprovalRequestsStack;
test.beforeEach(({ approval }) => {
  stack = approval;
});
const webUrl = () => stack.webUrl;
const appUrl = () => `${stack.webUrl}/approval-requests`;
const apiUrl = () => stack.apiUrl;

async function connect(page: Page, token: string) {
  await page.getByLabel("Access token", { exact: true }).fill(token);
  await page.getByRole("button", { name: "Connect", exact: true }).click();
}

async function loseFirstCreationResponse(
  page: Page,
  failure: "disconnect" | "empty" = "disconnect",
) {
  const attempts: { key: string | null; body: string | null; id: string }[] =
    [];
  await page.route("**/api/approval-requests", async (route) => {
    const request = route.request();
    if (request.method() !== "POST") return route.continue();
    // Let the API and PostgreSQL finish the write before dropping its reply.
    const response = await route.fetch();
    expect(response.status()).toBe(201);
    const item = (await response.json()) as { id: string };
    expect(item.id).toBeTruthy();
    attempts.push({
      key: await request.headerValue("idempotency-key"),
      body: request.postData(),
      id: item.id,
    });
    if (attempts.length === 1) {
      if (failure === "disconnect") return route.abort("connectionreset");
      return route.fulfill({
        status: 201,
        headers: { "Content-Length": "0", "Content-Type": "application/json" },
        body: "",
      });
    }
    return route.fulfill({ response });
  });
  return attempts;
}

test("a lost creation response can be replayed after inspecting the committed request", async ({
  page,
}) => {
  const attempts = await loseFirstCreationResponse(page);
  await page.goto(appUrl());
  await connect(page, stack.ownerToken);
  const title = page.getByRole("textbox", { name: "Title" });
  const description = page.getByLabel("Description", { exact: true });
  await title.fill("  Replayed request  ");
  await description.fill("  Same details  ");
  await page.getByRole("button", { name: "Create draft" }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Creation outcome is unknown",
  );
  await expect(title).not.toBeEditable();
  await expect(description).not.toBeEditable();
  expect(attempts).toHaveLength(1);
  expect(attempts[0].key).toBeTruthy();
  expect(JSON.parse(attempts[0].body!)).toEqual({
    title: "Replayed request",
    description: "Same details",
  });
  await page.getByRole("button", { name: "Check my requests" }).click();
  await page.getByRole("link", { name: /Replayed request/ }).click();
  await expect(
    page.getByRole("heading", { name: "Replayed request" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "All requests" }).click();
  await expect(title).not.toBeEditable();
  await expectNoStoredUserData(page);
  // A temporary rejection of the retry cannot settle the original outcome.
  await page.route(
    "**/api/approval-requests",
    (route) =>
      route.fulfill({
        status: 429,
        headers: { "Retry-After": "1" },
        json: {
          error: {
            code: "RATE_LIMITED",
            message: "Slow down.",
            requestId: "req-test",
          },
        },
      }),
    { times: 1 },
  );
  await page.getByRole("button", { name: "Retry same draft" }).click();
  await expect(page.getByRole("alert")).toContainText("Too many requests");
  await expect(title).not.toBeEditable();
  await expect(description).not.toBeEditable();
  await page.getByRole("button", { name: "Retry same draft" }).click();
  await expect(
    page.getByRole("heading", { name: "Replayed request" }),
  ).toBeVisible();
  expect(attempts).toHaveLength(2);
  expect(attempts[1]).toEqual(attempts[0]);
  await page.getByRole("link", { name: "All requests" }).click();
  await expect(
    page.getByRole("link", { name: /Replayed request/ }),
  ).toHaveCount(1);
  await expect(title).toHaveValue("");
});

test("an empty 201 after commit preserves the exact creation attempt", async ({
  page,
}) => {
  const attempts = await loseFirstCreationResponse(page, "empty");
  await page.goto(appUrl());
  await connect(page, stack.ownerToken);
  const title = page.getByRole("textbox", { name: "Title" });
  await title.fill("Committed without a response body");
  await page.getByRole("button", { name: "Create draft" }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Creation outcome is unknown",
  );
  await expect(title).toHaveValue("Committed without a response body");
  await expect(title).not.toBeEditable();
  await page.getByRole("button", { name: "Retry same draft" }).click();
  await expect(
    page.getByRole("heading", { name: "Committed without a response body" }),
  ).toBeVisible();
  expect(attempts).toHaveLength(2);
  expect(attempts[0].key).toBeTruthy();
  expect(attempts[1]).toEqual(attempts[0]);
});

test("an uncertain creation requires a successful owner-list check before a new intent", async ({
  page,
}) => {
  const attempts = await loseFirstCreationResponse(page);
  await page.goto(appUrl());
  await connect(page, stack.reviewerToken);
  await page.getByRole("link", { name: "For review" }).click();
  const title = page.getByRole("textbox", { name: "Title" });
  const check = page.getByRole("button", { name: "Check my requests" });
  const another = page.getByRole("button", { name: "Start another draft" });
  await title.fill("Check before starting over");
  await page.getByRole("button", { name: "Create draft" }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Creation outcome is unknown",
  );
  await expect(another).toHaveCount(0);
  await page.getByRole("link", { name: "Go to my recent requests" }).click();
  await expect(check).toBeEnabled();
  await page.route(
    "**/api/approval-requests?*",
    (route) => route.abort("connectionreset"),
    { times: 1 },
  );
  await check.click();
  await expect(
    page
      .getByRole("region", { name: "Requests", exact: true })
      .getByRole("alert"),
  ).toBeVisible();
  await expect(another).toHaveCount(0);
  await check.click();
  await expect(
    page.getByRole("link", { name: /Check before starting over/ }),
  ).toBeVisible();
  await another.click();
  await expect(title).toHaveValue("");
  await expect(title).toBeEditable();
  expect(attempts).toHaveLength(1);
  await title.fill("A distinct intent");
  await page.getByRole("button", { name: "Create draft" }).click();
  await expect(
    page.getByRole("heading", { name: "A distinct intent" }),
  ).toBeVisible();
  expect(attempts).toHaveLength(2);
  expect(attempts[1].key).toBeTruthy();
  expect(attempts[1].key).not.toEqual(attempts[0].key);
  expect(attempts[1].id).not.toEqual(attempts[0].id);
});

test("an uncertain draft is cleared when the credential session changes", async ({
  page,
}) => {
  await loseFirstCreationResponse(page);
  await page.goto(appUrl());
  await connect(page, stack.ownerToken);
  const title = page.getByRole("textbox", { name: "Title" });
  await title.fill("Session-bound creation");
  await page.getByRole("button", { name: "Create draft" }).click();
  await expect(
    page.getByRole("button", { name: "Retry same draft" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Disconnect" }).click();
  await connect(page, stack.reviewerToken);
  await expect(title).toHaveValue("");
  await expect(title).toBeEditable();
  await expect(
    page.getByRole("button", { name: "Retry same draft" }),
  ).toHaveCount(0);
  await expectNoStoredUserData(page);
});

test("local synthetic identities connect without persisting bearer tokens", async ({
  page,
}) => {
  const withoutOrigin = await page.request.post(
    `${webUrl()}/__orion_local_identity/owner`,
  );
  expect(withoutOrigin.status()).toBe(403);
  const localResponse = await page.request.post(
    `${webUrl()}/__orion_local_identity/owner`,
    { headers: { origin: webUrl() } },
  );
  expect(localResponse.status()).toBe(200);
  expect(localResponse.headers()["cache-control"]).toBe("no-store");
  await page.goto(appUrl());
  await page.getByRole("button", { name: "Use local owner" }).click();
  await expect(
    page.getByRole("heading", { name: "Approval requests" }),
  ).toBeVisible();
  await expect(page).not.toHaveURL(/eyJ[A-Za-z0-9_-]+/);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: /Connect with/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Use local reviewer" }).click();
  await expect(
    page.getByRole("heading", { name: "Approval requests" }),
  ).toBeVisible();
  await expectNoStoredUserData(page);
});

test("owner creates, edits, submits and a different reviewer approves through PostgreSQL", async ({
  page,
}) => {
  const title = `Browser request ${Date.now()}`;
  await page.goto(appUrl());
  await connect(page, stack.ownerToken);
  await expect(
    page.getByRole("heading", { name: "Approval requests" }),
  ).toBeVisible();
  await page.getByRole("textbox", { name: "Title" }).fill(title);
  await page
    .getByLabel("Description", { exact: true })
    .fill("Original description");
  await page.getByRole("button", { name: "Create draft" }).click();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  const id = new URL(page.url()).pathname.split("/").at(-1)!;
  await page
    .getByLabel("Description", { exact: true })
    .fill("Edited description");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.locator("p.description")).toHaveText("Edited description");
  await page.getByRole("button", { name: "Submit for review" }).click();
  await expect(page.getByText("SUBMITTED", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "All requests" }).click();
  await expect(
    page.getByRole("link", { name: new RegExp(title) }),
  ).toContainText("SUBMITTED");
  await page.getByRole("link", { name: new RegExp(title) }).click();
  await page.getByRole("button", { name: "Approve" }).click();
  await expect(page.getByRole("alert")).toContainText("permission");
  await page.getByRole("button", { name: "Disconnect" }).click();
  await connect(page, stack.reviewerToken);
  await page.getByRole("link", { name: "All requests" }).click();
  await page.getByRole("link", { name: "For review" }).click();
  await expect(page).toHaveURL(/scope=reviewable/);
  await page.reload();
  await expect(page).toHaveURL(/scope=reviewable/);
  await connect(page, stack.reviewerToken);
  await page.getByRole("link", { name: new RegExp(title) }).click();
  await expect(page).toHaveURL(new RegExp(`/approval-requests/${id}$`));
  await page.getByRole("button", { name: "Approve" }).click();
  await expect(page.getByText("APPROVED", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page).toHaveURL(new RegExp(`/approval-requests/${id}$`));
  await connect(page, stack.reviewerToken);
  await expect(page.getByRole("alert")).toContainText("not found");
  await page.getByRole("button", { name: "Disconnect" }).click();
  await connect(page, stack.ownerToken);
  await expect(page.getByText("APPROVED", { exact: true })).toBeVisible();
});

test("a stale browser mutation reports conflict and preserves the newer database state", async ({
  page,
}) => {
  const title = `Stale request ${Date.now()}`;
  await page.goto(appUrl());
  await connect(page, stack.ownerToken);
  await page.getByRole("textbox", { name: "Title" }).fill(title);
  await page.getByRole("button", { name: "Create draft" }).click();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  const id = new URL(page.url()).pathname.split("/").at(-1)!;
  const response = await fetch(`${apiUrl()}/approval-requests/${id}/submit`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${stack.ownerToken}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ expectedVersion: 1 }),
  });
  expect(response.status).toBe(200);
  await page.getByRole("button", { name: "Submit for review" }).click();
  await expect(page.getByRole("alert")).toContainText("changed");
  await page.getByRole("button", { name: "Reload current request" }).click();
  await expect(page.getByText("SUBMITTED", { exact: true })).toBeVisible();
});

test("a late creation response cannot navigate a replacement credential session", async ({
  page,
}) => {
  let releaseResponse!: () => void;
  const released = new Promise<void>((resolve) => {
    releaseResponse = resolve;
  });
  let responseReady!: () => void;
  const ready = new Promise<void>((resolve) => {
    responseReady = resolve;
  });
  await page.route("**/api/approval-requests", async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    const response = await route.fetch();
    responseReady();
    await released;
    await route.fulfill({ response });
  });
  await page.goto(appUrl());
  await connect(page, stack.ownerToken);
  await page.getByRole("textbox", { name: "Title" }).fill("Delayed creation");
  await page.getByRole("button", { name: "Create draft" }).click();
  await ready;
  await expect(page.getByRole("textbox", { name: "Title" })).toBeDisabled();
  await expect(page.getByLabel("Description", { exact: true })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Creating…" })).toBeDisabled();
  await page.getByRole("button", { name: "Disconnect" }).click();
  await connect(page, stack.reviewerToken);
  const completed = page.waitForResponse(
    (response) => response.request().method() === "POST",
  );
  releaseResponse();
  await completed;
  // Flush the completed response's React updates before checking the new view.
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
  await expect(page).toHaveURL(new RegExp(`^${appUrl()}/?(?:\\?.*)?$`));
  await expect(
    page.getByRole("heading", { name: "Approval requests" }),
  ).toBeVisible();
});

test("a late draft response cannot restore former-session data to the cache", async ({
  page,
}) => {
  await page.goto(appUrl());
  await connect(page, stack.ownerToken);
  await page
    .getByRole("textbox", { name: "Title" })
    .fill("Delayed private draft");
  await page.getByRole("button", { name: "Create draft" }).click();
  await expect(
    page.getByRole("heading", { name: "Delayed private draft" }),
  ).toBeVisible();

  let releaseResponse!: () => void;
  const released = new Promise<void>((resolve) => {
    releaseResponse = resolve;
  });
  let responseReady!: () => void;
  const ready = new Promise<void>((resolve) => {
    responseReady = resolve;
  });
  await page.route("**/api/approval-requests/*/draft", async (route) => {
    const response = await route.fetch();
    responseReady();
    await released;
    await route.fulfill({ response });
  });
  await page
    .getByLabel("Description", { exact: true })
    .fill("Former session data");
  await page.getByRole("button", { name: "Save draft" }).click();
  await ready;
  await page.getByRole("button", { name: "Disconnect" }).click();
  await connect(page, stack.reviewerToken);
  await expect(page.getByRole("alert")).toContainText("not found");
  const completed = page.waitForResponse(
    (response) => response.request().method() === "PUT",
  );
  releaseResponse();
  await completed;
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
  await expect(page.getByRole("alert")).toContainText("not found");
  await expect(
    page.getByText("Former session data", { exact: true }),
  ).toHaveCount(0);
});
