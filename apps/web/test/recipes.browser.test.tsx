import { expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { Example } from "../src/documentation/examples.js";
import { patterns } from "../src/documentation/patterns.js";

function example(id: string) {
  return render(
    <div className="docs-preview product-theme">
      <Example id={id} />
    </div>,
  );
}

function pattern(id: (typeof patterns)[number]["id"]) {
  const Recipe = patterns.find((entry) => entry.id === id)!.render;
  return render(
    <div className="docs-preview product-theme">
      <Recipe />
    </div>,
  );
}

test("the live button exposes native availability and variant controls", async () => {
  const page = await example("button-states");
  const save = page.getByRole("button", { name: "Save example" });
  await expect.element(save).toHaveClass("ui-button-primary");
  await page.getByRole("checkbox", { name: "Primary" }).click();
  await expect.element(save).toHaveClass("ui-button-secondary");
  await page.getByRole("checkbox", { name: "Pending" }).click();
  await expect
    .element(page.getByRole("button", { name: "Saving…", exact: true }))
    .toBeDisabled();
  await page.getByRole("checkbox", { name: "Pending" }).click();
  await save.click();
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent(
      "Demonstration action selected and no request was made.",
    );
});

test("the field example keeps input when disabled and updates its error relationship", async () => {
  const page = await example("text-field-states");
  const name = page.getByRole("textbox", { name: "Example name" });
  await name.fill("Sample");
  await page.getByRole("checkbox", { name: "Disable name" }).click();
  await expect.element(name).toBeDisabled();
  await expect.element(name).toHaveValue("Sample");
  const email = page.getByRole("textbox", { name: "Example email" });
  await expect
    .element(email)
    .toHaveAccessibleDescription("Enter an email address.");
  await page.getByRole("checkbox", { name: "Show email error" }).click();
  await expect.element(email).not.toHaveAttribute("aria-invalid");
  await expect.element(email).not.toHaveAttribute("aria-describedby");
});

test("the notice removes the reload action on an uncertain write", async () => {
  const page = await example("unavailable-reload");
  await page.getByRole("button", { name: "Reload" }).click();
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Demonstration reload selected. No request was made.");
  await page
    .getByRole("checkbox", { name: "Show an uncertain update" })
    .click();
  await expect
    .element(page.getByRole("alert"))
    .toHaveTextContent(
      "Update outcome is unknown. Reload the current data before deciding whether to try again.",
    );
  await expect.element(page.getByRole("button")).not.toBeInTheDocument();
});

test("the form preserves invalid and conflicting drafts, then reports a successful local save", async () => {
  const page = await pattern("form");
  const name = page.getByRole("textbox", { name: "Equipment name" });
  const submit = page.getByRole("button", { name: "Add equipment" });
  await name.fill("AB");
  await submit.click();
  await expect.element(name).toHaveFocus();
  await expect.element(name).toHaveAttribute("aria-invalid", "true");
  await name.fill("Field recorder");
  await submit.click();
  await expect.element(name).toHaveValue("Field recorder");
  await expect
    .element(page.getByRole("alert"))
    .toHaveTextContent("This item already exists. Choose another name.");
  await name.fill("Camera");
  await userEvent.keyboard("{Enter}");
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Added Camera to this preview.");
  await expect.element(name).toHaveValue("");
  await expect.element(page.getByRole("alert")).not.toBeInTheDocument();
});

test("filters combine, announce counts and clear together", async () => {
  const page = await pattern("filters");
  await page.getByRole("searchbox").fill("Studio");
  await page.getByRole("checkbox", { name: "Available only" }).click();
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("1 of 3 items");
  await expect.element(page.getByText("Studio tripod")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("3 of 3 items");
  await expect.element(page.getByRole("searchbox")).toHaveValue("");
});

test("table sorts, resets the current page after filtering and handles no matches", async () => {
  const page = await pattern("table");
  const next = page.getByRole("button", { name: "Next" });
  await next.click();
  await expect.element(next).toBeDisabled();
  await expect.element(page.getByRole("status")).toHaveTextContent("3–4 of 4");
  await page.getByRole("button", { name: "Sort by equipment name" }).click();
  await expect
    .element(page.getByRole("columnheader", { name: /Sort by equipment name/ }))
    .toHaveAttribute("aria-sort", "descending");
  await expect.element(page.getByRole("status")).toHaveTextContent("1–2 of 4");
  await next.click();
  await page.getByRole("searchbox").fill("Office");
  await expect
    .element(page.getByRole("rowheader", { name: "Portable projector" }))
    .toBeVisible();
  await page.getByRole("searchbox").fill("Unknown");
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("No matching locations");
});

test("the confirmation defaults to cancellation, supports Escape and restores trigger focus", async () => {
  const page = await pattern("confirmation");
  const trigger = page.getByRole("button", { name: "Delete equipment" });
  await trigger.click();
  await expect
    .element(page.getByRole("button", { name: "Keep equipment" }))
    .toHaveFocus();
  await userEvent.keyboard("{Escape}");
  await expect.element(trigger).toHaveFocus();
  await trigger.click();
  await page.getByRole("button", { name: "Delete Field recorder" }).click();
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Field recorder deleted from this preview.");
  await page.getByRole("button", { name: "Restore sample" }).click();
  await expect.element(trigger).toBeVisible();
});

test("details close the previous item's disclosure when selection changes", async () => {
  const page = await pattern("detail");
  await page.getByText("Handling notes").click();
  await expect
    .element(page.getByText("Store with two charged batteries."))
    .toBeVisible();
  await page.getByRole("combobox").selectOptions("EQ-102");
  await expect.element(page.getByText("Workshop")).toBeVisible();
  await expect
    .element(page.getByText("The case includes two stands."))
    .not.toBeVisible();
});

test("refresh holds the old list while busy and announces completion", async () => {
  const page = await pattern("loading");
  await page.getByRole("button").click();
  await expect.element(page.getByRole("button")).toBeDisabled();
  await expect
    .element(page.getByRole("list"))
    .toHaveAttribute("aria-busy", "true");
  await expect.element(page.getByText("On loan")).toBeVisible();
  await expect
    .element(page.getByRole("status"), { timeout: 4000 })
    .toHaveTextContent("Inventory version 2");
  await expect.element(page.getByRole("button")).toBeEnabled();
});

test("the empty state offers an initial action and a reset", async () => {
  const page = await pattern("empty");
  await page.getByRole("button", { name: "Add sample item" }).click();
  await expect
    .element(page.getByRole("listitem"))
    .toHaveTextContent("Field recorder");
  await page.getByRole("button", { name: "Clear sample" }).click();
  await expect.element(page.getByText("No equipment yet")).toBeVisible();
});

test("error recovery moves focus back to the inventory when its retry button disappears", async () => {
  const page = await pattern("error");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect
    .element(page.getByRole("group", { name: "Inventory results" }))
    .toHaveFocus();
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Inventory restored. Field recorder is available.");
  await page.getByRole("button", { name: "Simulate a failed read" }).click();
  await expect.element(page.getByRole("alert")).toBeVisible();
});
