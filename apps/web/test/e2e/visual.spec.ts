import { expect, test, type Locator, type Page } from "@playwright/test";

// Hold the theme inputs constant across projects. The real controls, their
// stylesheets and their layout in the live examples remain under test.
const palette = {
  surface: "#f4fbfc",
  border: "#496168",
  action: "#126351",
  focus: "#6b269c",
  danger: "#a32818",
  "danger-surface": "#fff2f0",
  "danger-border": "#ce5048",
};

async function specimen(page: Page, name: string) {
  await page.goto(`${process.env.ORION_E2E_WEB_URL!}/docs/components/${name}`);
  const preview = page.locator("#examples .docs-preview.product-theme").first();
  await expect(preview).toBeVisible();
  await preview.evaluate((element, colors) => {
    for (const [role, color] of Object.entries(colors))
      element.style.setProperty(`--ui-color-${role}`, color);
    element.style.setProperty("--ui-font-size", "16px");
    element.style.setProperty("--ui-radius", "8px");
    element.style.setProperty("--ui-space-2", "8px");
    element.style.setProperty("--ui-space-3", "12px");
    element.style.setProperty("--ui-space-4", "16px");
  }, palette);
  return preview;
}

// Sample actual Chromium pixels away from glyphs and rounded corners.
// Fractional CSS positions can add a pixel at either side of a cropped PNG.
async function expectPaint(control: Locator, stroke: string, fill: string) {
  const png = await control.screenshot({
    animations: "disabled",
    scale: "css",
  });
  const pixels = await control.page().evaluate(async (encoded) => {
    const bytes = Uint8Array.from(atob(encoded), (value) =>
      value.charCodeAt(0),
    );
    const image = await createImageBitmap(
      new Blob([bytes], { type: "image/png" }),
    );
    const context = new OffscreenCanvas(image.width, image.height).getContext(
      "2d",
    )!;
    context.drawImage(image, 0, 0);
    const { width, height } = image;
    image.close();
    const sample = (y: number) => {
      const rgba = context.getImageData(Math.floor(width / 2), y, 1, 1).data;
      return (
        "#" +
        Array.from(rgba.slice(0, 3), (byte) =>
          byte.toString(16).padStart(2, "0"),
        ).join("")
      );
    };
    return {
      top: [sample(0), sample(1)],
      interior: [sample(5), sample(height - 6)],
      bottom: [sample(height - 2), sample(height - 1)],
    };
  }, png.toString("base64"));
  await test
    .info()
    .attach("Control paint", { body: png, contentType: "image/png" });
  expect(pixels.top).toContain(stroke);
  expect(pixels.interior).toEqual([fill, fill]);
  expect(pixels.bottom).toContain(stroke);
  await expect(control).toHaveCSS("border-radius", "8px");
}

test("Button paints its primary and secondary surfaces and dims pending actions", async ({
  page,
}) => {
  const preview = await specimen(page, "Button");
  const save = preview.getByRole("button", {
    name: "Save example",
    exact: true,
  });
  await expect(save).toHaveCSS("height", "42px");
  await expectPaint(save, palette.action, palette.action);
  await preview.getByRole("checkbox", { name: "Primary" }).uncheck();
  await expectPaint(save, palette.border, palette.surface);
  await preview.getByRole("checkbox", { name: "Pending" }).check();
  const pending = preview.getByRole("button", { name: "Saving…", exact: true });
  await expect(pending).toBeDisabled();
  await expect(pending).toHaveCSS("opacity", "0.6");
});

test("TextField paints validation borders and preserves visible keyboard focus", async ({
  page,
}) => {
  const preview = await specimen(page, "TextField");
  const email = preview.getByRole("textbox", { name: "Example email" });
  await expect(email).toHaveCSS("height", "50px");
  await expectPaint(email, palette.danger, palette.surface);
  await preview.getByRole("checkbox", { name: "Show email error" }).uncheck();
  await expectPaint(email, palette.border, palette.surface);
  await preview.getByRole("textbox", { name: "Example name" }).focus();
  await page.keyboard.press("Tab");
  await expect(email).toBeFocused();
  await expect(email).toHaveCSS("outline", "rgb(107, 38, 156) solid 3px");
  await expect(email).toHaveCSS("outline-offset", "3px");
});

test("ErrorNotice keeps the recovery action inside its tinted surface at narrow widths", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const preview = await specimen(page, "ErrorNotice");
  const notice = preview.getByRole("alert");
  await expectPaint(
    notice,
    palette["danger-border"],
    palette["danger-surface"],
  );
  const reload = notice.getByRole("button", { name: "Reload" });
  await expectPaint(reload, palette.border, palette.surface);
  expect(
    await notice.evaluate(
      (element) => element.scrollWidth <= element.clientWidth,
    ),
  ).toBe(true);
  const box = (await notice.boundingBox())!;
  const action = (await reload.boundingBox())!;
  expect(action.x - box.x).toBeCloseTo(17);
  expect(box.y + box.height - action.y - action.height).toBeCloseTo(13);
  expect(box.x + box.width).toBeLessThanOrEqual(390);
});
