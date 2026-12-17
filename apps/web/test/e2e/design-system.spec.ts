import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { test, expect, type Page } from "@playwright/test";
import { expectNoStoredUserData } from "./storage.ts";

const web = () => process.env.ORION_E2E_WEB_URL!;
if (process.env.ORION_UI_FIXTURE === "ledger") {
  test("the upgraded disposable product keeps its approved layout, theme and new control", async ({
    page,
  }) => {
    await page.goto(web());
    await expect(
      page.getByRole("heading", { name: "Ledger overview" }),
    ).toBeVisible();
    await expect(page.getByText("Ready for review")).toBeVisible();
    await page.goto(web() + "/docs/design-system");
    await expect(page.locator(".ds-palette")).toContainText("#005f4e");
    await page.goto(web() + "/docs/components/LedgerBadge");
    await expect(page.locator(".docs-preview")).toContainText("Ready");
    await expect(page.locator("#consumers a")).toHaveText(
      "apps/web/src/home.tsx",
    );
    await page.goto(web() + "/docs/components/Button");
    await expect(
      page.getByRole("button", { name: "Save example", exact: true }),
    ).toHaveCSS("background-color", "rgb(0, 95, 78)");
  });
}
async function audit(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(results.violations).toEqual([]);
}

test("design system uses current tokens and compares the same content without saving a decision", async ({
  page,
}) => {
  const ambiguousPaths: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes('Generated path "/docs"'))
      ambiguousPaths.push(message.text());
  });
  await page.goto(web() + "/");
  await expect(page.locator("#root > *").first()).toBeAttached();
  await page.goto(web() + "/docs/design-system");
  await expect(page.locator(".ds-palette")).toContainText("--ui-color-action");
  const action = await page
    .locator(".ds-foundations")
    .evaluate((item) =>
      getComputedStyle(item).getPropertyValue("--ui-color-action").trim(),
    );
  expect(action).toBeTruthy();
  await expect(
    page.locator(".ds-palette li").filter({ hasText: "--ui-color-action" }),
  ).toContainText(action);
  await audit(page);
  await page.getByRole("link", { name: "Overview", exact: true }).click();
  await expect(page).toHaveURL(web() + "/docs");
  await page.goBack();
  await expect(page.locator(".ds-palette")).toBeVisible();
  expect(ambiguousPaths).toEqual([]);
  const nav = page.getByRole("navigation", {
    name: "Design system",
    exact: true,
  });
  await nav.getByRole("link", { name: "Visual directions" }).click();
  const screen = page.getByRole("region", { name: "Inventory preview" });
  await expect(screen.getByRole("listitem")).toHaveCount(3);
  await screen.getByRole("button", { name: "Ready only" }).click();
  const backgrounds = new Set<string>();
  for (const label of ["Compact", "Editorial", "High contrast"]) {
    await page.getByRole("button", { name: label, exact: true }).click();
    await expect(screen.getByRole("listitem")).toHaveCount(2);
    backgrounds.add(
      await screen.evaluate(
        (element) => getComputedStyle(element).backgroundColor,
      ),
    );
  }
  expect(backgrounds.size).toBe(3);
  await page.getByLabel("Narrow preview").check();
  await page.setViewportSize({ width: 375, height: 800 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375);
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Current theme" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expectNoStoredUserData(page);
});

test("the palette follows IA-MNS theme changes without reloading", async ({
  page,
}) => {
  await page.goto(web() + "/docs/design-system");
  const action = page
    .locator(".ds-palette li")
    .filter({ hasText: "--ui-color-action" });
  await expect(action).toContainText("#2b3e84");
  await page.getByRole("button", { name: "Ativar modo escuro" }).click();
  await expect(action).toContainText("#9fb2f4");
  await audit(page);
  await page.getByRole("button", { name: "Ativar modo claro" }).click();
  await expect(action).toContainText("#2b3e84");
  await expectNoStoredUserData(page);
});

test("pattern links load compiled examples, show matching source and keep actions local", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/api/"))
      requests.push(request.url());
  });
  await page.goto(web() + "/docs/design-system/patterns");
  const links = page
    .getByRole("navigation", { name: "Interaction patterns" })
    .getByRole("link");
  await expect(links).toHaveCount(8);
  const ids = [
    "form",
    "filters",
    "table",
    "confirmation",
    "detail",
    "loading",
    "empty",
    "error",
  ];
  for (const [index, id] of ids.entries()) {
    await links.nth(index).click();
    await expect(page).toHaveURL(web() + "/docs/design-system/patterns/" + id);
    await expect(page.locator(".docs-preview .recipe")).toBeVisible();
    const source = readFileSync(
      new URL(
        "../../src/documentation/recipes/" + id + ".tsx",
        import.meta.url,
      ),
      "utf8",
    )
      .replaceAll("\r\n", "\n")
      .trimEnd();
    expect(await page.locator(".ds-source pre code").textContent()).toBe(
      source,
    );
    if (index === 0) await audit(page);
  }
  await page.setViewportSize({ width: 360, height: 800 });
  await links.nth(2).click();
  await expect(page.locator(".docs-preview table")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
  expect(requests).toEqual([]);
  await expectNoStoredUserData(page);
});

test("component examples expose usable source, ownership and a safe clipboard fallback", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: (value: string) => {
          if (document.documentElement.dataset.copied)
            return Promise.reject(new Error("Clipboard unavailable"));
          document.documentElement.dataset.copied = value;
          return Promise.resolve();
        },
      },
    });
  });
  await page.goto(web() + "/docs/components/Button");
  const preview = page.locator("#examples .docs-preview").first();
  await preview.getByLabel("Pending").check();
  await expect(
    preview.getByRole("button", { name: "Saving…", exact: true }),
  ).toBeDisabled();
  const source = readFileSync(
    new URL(
      "../../src/documentation/recipes/button-states.tsx",
      import.meta.url,
    ),
    "utf8",
  )
    .replaceAll("\r\n", "\n")
    .trimEnd();
  const copy = page.getByRole("button", { name: "Copy code" }).first();
  await copy.click();
  await expect(page.locator(".ds-source").first()).toContainText("Copied");
  expect(
    await page.evaluate(() => document.documentElement.dataset.copied),
  ).toBe(source);
  await copy.click();
  await expect(page.locator(".ds-source").first()).toContainText(
    "copy it manually",
  );
  const entry = JSON.parse(
    readFileSync(
      new URL(
        "../../src/generated/pages/components/Button.json",
        import.meta.url,
      ),
      "utf8",
    ),
  ) as { usages: { url: string; file: string }[] };
  await expect(page.locator("#consumers a")).toHaveCount(entry.usages.length);
  for (const item of entry.usages) {
    expect(item.file).not.toContain("documentation/");
    await expect(
      page.locator("#consumers").getByRole("link", { name: item.file }),
    ).toHaveAttribute("href", item.url);
  }
  await expectNoStoredUserData(page);
});
