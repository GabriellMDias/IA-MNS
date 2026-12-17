import assert from "node:assert/strict";
import test from "node:test";
import { getComponentUsages, inspectUi } from "./usage.mjs";
import { checkContracts } from "./contracts.mjs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");
const src = "apps/web/src/";
const entry = src + "components.tsx";
const component = {
  name: "Tag",
  exportName: "Tag",
  id: "Tag",
  scope: "shared",
  source: entry,
};

test("usage follows aliases and re-exports and excludes infrastructure, shadows and type-only references", () => {
  const sources = new Map([
    [
      src + "z.tsx",
      'import { Tag as Alias } from "./components.js"; const Badge = Alias; const z = <><Alias/><Badge/></>;',
    ],
    [
      src + "a.tsx",
      'import * as Ui from "./components.js"; const a = <Ui.Tag>Example</Ui.Tag>;',
    ],
    [
      src + "more.tsx",
      'import type { Tag } from "./components.js"; type More = typeof Tag;',
    ],
    [
      src + "unused.tsx",
      'import { Tag } from "./components.js"; const text = "<Tag/>";',
    ],
    [
      src + "local.tsx",
      'import { Tag } from "./components.js"; function demo(Tag: unknown) { return <Tag/>; }',
    ],
    [entry, 'export { Pill as Tag } from "./ui/labels.js";'],
    [src + "ui/labels.tsx", "export const Pill = () => <b/>;"],
    ...[
      "documentation/examples",
      "generated/data",
      "features/page.test",
      "features/examples/example",
    ].map((name) => [
      src + name + ".tsx",
      'import { Tag } from "../components.js"; const preview = <Tag/>;',
    ]),
  ]);
  const result = inspectUi(sources, [component]);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.warnings, []);
  assert.deepEqual(result.usages.get("Tag"), [src + "a.tsx", src + "z.tsx"]);
  assert.deepEqual(
    getComponentUsages(new Map([...sources].reverse()), [component]),
    result.usages,
  );
});

test("same name is not evidence of shared identity, and unused components are advisory", () => {
  const sources = new Map([
    [entry, "export const Tag = () => <span/>;"],
    [src + "feature/ui.tsx", "export const Tag = () => <span/>;"],
    [
      src + "other.tsx",
      'import {Tag} from "./feature/ui.js"; const local = <Tag/>;',
    ],
  ]);
  const { usages, warnings, errors } = inspectUi(sources, [
    component,
    {
      ...component,
      source: src + "feature/ui.tsx",
      scope: "feature-specific",
      id: "feature.Tag",
    },
  ]);
  assert.deepEqual(errors, []);
  assert.deepEqual(usages.get("Tag"), []);
  assert.deepEqual(usages.get("feature.Tag"), [src + "other.tsx"]);
  assert.match(warnings.join("\n"), /Possible duplicate Tag/);
  assert.match(warnings.join("\n"), /Tag has no static JSX usage/);
});

test("reused feature components and public UI need classification, with justified local helpers", () => {
  const sources = new Map([
    [
      src + "billing/ui/index.tsx",
      [
        "export interface Options { show: boolean }",
        "export const Flag = true;",
        "/** @uiPrivate Used within one display branch. */",
        "export function PrivateTag() {return <i/>;}",
        "/** @uiPrivate */",
        "export const MissingReason = () => <i/>;",
        "export function PublicTag() {return <i/>;}",
      ].join("\n"),
    ],
    [
      src + "billing/value.tsx",
      "/** @uiPrivate Only for one consumer. */\nexport function Money() { return <em/>; }",
    ],
    [
      src + "billing/details.tsx",
      'import { Money } from "./value.js"; export function DetailsPage(){ return <Money/>;}',
    ],
    [
      src + "billing/list.tsx",
      'import { Money as Value } from "./value.js"; export const ListPage = () => <Value/>;',
    ],
    [
      src + "billing/layout.tsx",
      "export function ValueProvider(){return <div/>;}",
    ],
  ]);
  const issues = inspectUi(sources, []).errors;
  assert.equal(issues.length, 3);
  assert.match(issues.join("\n"), /PublicTag needs component metadata/);
  assert.match(issues.join("\n"), /MissingReason needs a reason/);
  assert.match(issues.join("\n"), /Money needs component metadata/);
  sources.delete(src + "billing/details.tsx");
  assert.doesNotMatch(inspectUi(sources, []).errors.join("\n"), /Money/);
});

test("props and isolated examples are checked against actual TypeScript without execution", () => {
  const source = src + "ui-check-fixture.tsx";
  const sources = new Map([
    [
      source,
      [
        'import type {ComponentPropsWithRef} from "react";',
        'type Info = ComponentPropsWithRef<"button"> & {label: string; emphasis?: "primary" | "subtle"};',
        "export function Tag({label}: Info) { return <button>{label}</button>; }",
        'type CountProps = { value?: number; status: "ok" } | { value: number; status: "error"; note: string; pending: boolean };',
        "export function Count(props: CountProps) {return <span>{props.value}</span>;}",
      ].join("\n"),
    ],
  ]);
  const errors = checkContracts(root, sources, [
    {
      ...component,
      source,
      props: [
        { name: "label", type: "string", required: true },
        { name: "emphasis", type: "subtle | primary", required: false },
        { name: "type", type: "button | submit | reset", required: false },
        { name: "…buttonProps", type: 'ComponentPropsWithRef<"button">' },
      ],
      examples: [
        { id: "fragment", code: '<Tag label="Test" /><Tag label="Other" />' },
        {
          id: "module",
          code: 'import { Tag } from "./ui-check-fixture.js"; throw new Error("Must not run"); export const demo = <Tag label="test" />;',
        },
        { id: "invalidProp", code: "<Tag label={123}/>" },
        { id: "unknown", code: "<Tag label={missingName}/>" },
        { id: "syntax", code: "<Tag label= />" },
      ],
    },
    {
      ...component,
      source,
      name: "Count",
      id: "Count",
      exportName: "Count",
      draft: true,
      metadataSource: src + "components.docs.json",
      props: [
        { name: "value", type: "string", required: true },
        { name: "pending", type: "any" },
        { name: "status", type: "ok | error", required: true },
        { name: "removed", type: "string" },
      ],
      examples: [],
    },
  ]).join("\n");
  assert.doesNotMatch(errors, /fragment|module |Tag\./);
  assert.match(errors, /invalidProp .*not assignable/);
  assert.match(errors, /unknown .*missingName/);
  assert.match(errors, /syntax /);
  assert.match(errors, /Count\.value has incorrect requiredness/);
  assert.match(errors, /Count is a draft.*components\.docs\.json/);
  assert.match(errors, /Count\.value type does not match/);
  assert.match(errors, /Count\.pending type does not match/);
  assert.match(errors, /Count\.note is missing prop documentation/);
  assert.match(errors, /Count\.removed is not a component prop/);
  assert.doesNotMatch(errors, /Count\.status/);
});
