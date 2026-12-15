import console from "node:console";
import path from "node:path";
import { readSources } from "../documentation/files.mjs";
import { readComponents } from "../documentation/components.mjs";
import { checkContracts } from "./contracts.mjs";
import { inspectUi } from "./usage.mjs";

const args = process.argv.slice(2);
if (args.length && (args.length > 1 || args[0] !== "--usage"))
  throw new Error("Use pnpm ui:check or pnpm ui:usage.");
const root = path.resolve(import.meta.dirname, "../..");
const usageSources = new Map();
const sources = await readSources(root, { usageSources });
const { components } = readComponents(sources);
const { usages, errors, warnings } = inspectUi(usageSources, components);
if (args.includes("--usage")) {
  for (const [id, files] of usages) {
    console.log(id + " (" + files.length + " product files)");
    for (const file of files) console.log("  " + file);
  }
} else {
  errors.push(...checkContracts(root, sources, components));
}
for (const warning of warnings) console.warn("UI review: " + warning);
for (const error of errors) console.error("UI validation: " + error);
if (errors.length) process.exitCode = 1;
else
  console.log(
    "UI inventory passed for " + components.length + " documented components.",
  );
