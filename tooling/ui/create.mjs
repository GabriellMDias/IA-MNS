import console from "node:console";
import {
  lstatSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  unlinkSync,
  rmdirSync,
} from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import prettier from "prettier";
import ts from "typescript";
import { readSources } from "../documentation/files.mjs";
import { readComponents } from "../documentation/components.mjs";

const src = "apps/web/src";
const barrel = src + "/components.tsx";
const registry = src + "/documentation/examples.tsx";

function register(text, name, id) {
  const file = ts.createSourceFile(
    registry,
    text,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const example = file.statements.find(
    (node) => ts.isFunctionDeclaration(node) && node.name?.text === "Example",
  );
  const dispatch = example?.body?.statements.find(
    (node) =>
      ts.isSwitchStatement(node) && node.expression.getText(file) === "id",
  );
  if (!dispatch || file.parseDiagnostics.length)
    throw new Error(
      "The example registry is customized. Register your component manually.",
    );
  const location = dispatch.caseBlock.getStart(file) + 1;
  return (
    `import { ${name}Example } from "./recipes/${name}Example.js";\n` +
    text.slice(0, location) +
    `\ncase "${id}": return <${name}Example />;\n` +
    text.slice(location)
  );
}

export async function createComponent(root, args) {
  const [name] = args;
  if (
    args.length !== 1 ||
    !/^[A-Z][a-zA-Z0-9]{1,63}$/.test(name) ||
    /^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])$/i.test(name)
  )
    throw new Error(
      "Usage: pnpm ui:create ComponentName (PascalCase, 2–64 letters or digits).",
    );
  const sources = await readSources(root);
  const { components } = readComponents(sources);
  if (
    components.some((item) =>
      [item.name, item.id].some(
        (value) => value.toLowerCase() === name.toLowerCase(),
      ),
    )
  )
    throw new Error(
      name +
        " is already in the catalog. Inspect it before creating another control.",
    );
  const directory = src + "/ui/" + name;
  const source = directory + "/index.tsx";
  const example = src + "/documentation/recipes/" + name + "Example.tsx";
  const id = name + "Example";
  const added = new Map([
    [
      source,
      `export function ${name}({label}: { label: string }) {
      return <span>{label}</span>;
    }`,
    ],
    [
      directory + "/components.docs.json",
      JSON.stringify({
        components: [
          {
            draft: true,
            name,
            source,
            scope: "shared",
            category: "Data Display",
            owner: "Web UI",
            summary: "Shows a short text label.",
            usage: "Use for a non-interactive value with a visible label.",
            avoid: "Use an action or link for interactive content.",
            responsive: "Allow long labels to wrap on narrow screens.",
            accessibility:
              "Use plain text and preserve the meaning without color.",
            props: [
              {
                name: "label",
                type: "string",
                meaning: "Visible text.",
                required: true,
              },
            ],
            states: ["Short label", "Long label"],
            examples: [
              {
                id,
                label: "Text labels",
                description: "Compare short and long labels.",
                source: example,
                live: true,
              },
            ],
          },
        ],
      }),
    ],
    [
      example,
      `import { ${name} } from "../../components.js";
      export function ${id}(){
        return <div><p><${name} label="Ready" /></p><p><${name} label="Waiting for final review" /></p></div>;
      }`,
    ],
    [
      "apps/web/test/" + name + ".browser.test.tsx",
      `import {expect,test} from "vitest";
      import {render} from "vitest-browser-react";
      import { ${name} } from "../src/components.js";
      test("${name} displays its label", async ()=>{
        const screen=await render(<${name} label="Ready" />);
        await expect.element(screen.getByText("Ready")).toBeVisible();
      });`,
    ],
  ]);
  const edits = new Map([
    [
      barrel,
      sources.get(barrel) +
        `\nexport { ${name} } from "./ui/${name}/index.js";\n`,
    ],
    [registry, register(sources.get(registry), name, id)],
  ]);
  // Check the complete plan, including ignored files and parent junctions,
  // before creating any files. Never replace a product's custom control.
  for (const file of [...added.keys(), ...edits.keys()]) {
    for (
      let parent = file;
      parent !== ".";
      parent = path.posix.dirname(parent)
    ) {
      const info = lstatSync(path.join(root, parent), {
        throwIfNoEntry: false,
      });
      if (!info) continue;
      if (
        info.isSymbolicLink() ||
        (parent === file
          ? !edits.has(file) || !info.isFile() || info.nlink !== 1
          : !info.isDirectory() || parent === directory)
      )
        throw new Error("Existing or linked scaffold path: " + parent);
    }
  }
  for (const entries of [added, edits])
    for (const [file, text] of entries)
      entries.set(file, await prettier.format(text, { filepath: file }));
  // The same source checks as generation also catch example/ID conflicts.
  readComponents(new Map([...sources, ...added, ...edits]));
  const files = [],
    folders = [],
    changed = [];
  try {
    for (const [file, text] of added) {
      const filename = path.join(root, file);
      const parent = path.dirname(filename);
      const missing = [];
      for (
        let next = parent;
        next !== root && !lstatSync(next, { throwIfNoEntry: false });
        next = path.dirname(next)
      ) {
        if (next === path.dirname(next))
          throw new Error("Invalid scaffold directory");
        missing.push(next);
      }
      for (const pathToCreate of missing.reverse()) {
        mkdirSync(pathToCreate);
        folders.unshift(pathToCreate);
      }
      writeFileSync(filename, text, { flag: "wx" });
      files.push(filename);
    }
    for (const [file, text] of edits) {
      const filename = path.join(root, file);
      if (readFileSync(filename, "utf8") !== sources.get(file))
        throw new Error("File changed during scaffolding: " + file);
      changed.push(file);
      writeFileSync(filename, text);
    }
  } catch (error) {
    for (const file of changed)
      writeFileSync(path.join(root, file), sources.get(file));
    for (const file of files) unlinkSync(file);
    for (const folder of folders) rmdirSync(folder);
    throw error;
  }
  return directory;
}

if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  try {
    const directory = await createComponent(
      path.resolve(import.meta.dirname, "../.."),
      process.argv.slice(2),
    );
    console.log(
      `Created ${directory}. Review the draft implementation, contract, example and browser test. Remove draft from its components.docs.json when ready, then run pnpm docs:references:write and pnpm ui:check.`,
    );
  } catch (error) {
    console.error("UI scaffold: " + error.message);
    process.exitCode = 1;
  }
}
