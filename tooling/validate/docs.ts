import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import MarkdownIt from "markdown-it";
import GithubSlugger from "github-slugger";

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const markdown = new MarkdownIt({ html: false, linkify: false });
const ignoredDirectories = new Set([
  ".git",
  "node_modules",
  "coverage",
  "dist",
  "playwright-report",
  "test-results",
]);
const adrName = /^(\d{4})-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;
const errors: string[] = [];

async function markdownFiles(directory: string): Promise<string[]> {
  const found: string[] = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory() && !ignoredDirectories.has(entry.name)) {
      found.push(...(await markdownFiles(absolute)));
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      found.push(absolute);
    }
  }
  return found;
}

function repositoryPath(absolute: string): string {
  return path.relative(root, absolute).replaceAll(path.sep, "/");
}

function isInsideRepository(absolute: string): boolean {
  const relative = path.relative(root, absolute);
  return (
    relative !== ".." &&
    !relative.startsWith(`..${path.sep}`) &&
    !path.isAbsolute(relative)
  );
}

function headingText(
  children: readonly { type: string; content: string }[],
): string {
  return children
    .filter(
      (child) =>
        child.type === "text" ||
        child.type === "code_inline" ||
        child.type === "image",
    )
    .map((child) => child.content)
    .join("");
}

type Document = {
  anchors: Set<string>;
  links: string[];
  metadata: string;
  title: string;
  sections: Set<string>;
};
const documents = new Map<string, Document>();

for (const file of (await markdownFiles(root)).sort()) {
  const name = repositoryPath(file);
  const source = await readFile(file, "utf8");
  const tokens = markdown.parse(source, {});
  const slugger = new GithubSlugger();
  const anchors = new Set<string>();
  const links: string[] = [];
  const sections = new Set<string>();
  const metadata: string[] = [];
  let title = "";
  let titleCount = 0;

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token.type === "heading_open") {
      if (token.tag === "h1") titleCount += 1;
      const inline = tokens[index + 1];
      if (inline?.type === "inline") {
        const text = headingText(inline.children ?? []);
        anchors.add(slugger.slug(text));
        if (token.level === 0 && token.tag === "h1") title = text;
        if (token.level === 0 && token.tag === "h2") sections.add(text);
      }
    }
    if (token.type !== "inline") continue;
    if (tokens[index - 1]?.type === "paragraph_open" && token.level === 1)
      metadata.push(token.content);
    for (const child of token.children ?? []) {
      if (child.type === "link_open") {
        const href = child.attrGet("href");
        if (typeof href === "string" && href) links.push(href);
      } else if (child.type === "image") {
        const src = child.attrGet("src");
        if (typeof src === "string" && src) links.push(src);
      }
    }
  }

  if (titleCount !== 1)
    errors.push(`${name}: expected one level-one heading, found ${titleCount}`);
  documents.set(name, {
    anchors,
    links,
    metadata: metadata.join("\n"),
    title,
    sections,
  });
}

const graph = new Map<string, Set<string>>();
let localLinks = 0;
for (const [name, document] of documents) {
  const targets = new Set<string>();
  graph.set(name, targets);
  for (const href of document.links) {
    if (/^[a-z][a-z\d+.-]*:/i.test(href) || href.startsWith("//")) continue;
    localLinks += 1;
    const [beforeFragment, fragment = ""] = href.split("#", 2);
    const relativeTarget = beforeFragment.split("?", 1)[0];
    let target: string;
    let decodedFragment: string;
    try {
      target = path.resolve(
        path.dirname(path.join(root, name)),
        decodeURIComponent(relativeTarget || "."),
      );
      decodedFragment = decodeURIComponent(fragment);
    } catch {
      errors.push(`${name}: invalid local link encoding: ${href}`);
      continue;
    }
    if (!relativeTarget) target = path.join(root, name);
    if (!isInsideRepository(target)) {
      errors.push(`${name}: local link leaves repository: ${href}`);
      continue;
    }
    let targetFile: string;
    try {
      const info = await stat(target);
      targetFile = info.isDirectory() ? path.join(target, "README.md") : target;
      if (info.isDirectory()) await stat(targetFile);
    } catch {
      errors.push(`${name}: missing local target: ${href}`);
      continue;
    }
    const targetName = repositoryPath(targetFile);
    if (documents.has(targetName)) {
      targets.add(targetName);
      if (
        decodedFragment &&
        !documents.get(targetName)?.anchors.has(decodedFragment)
      ) {
        errors.push(
          `${name}: missing heading #${decodedFragment} in ${targetName}`,
        );
      }
    } else if (targetName.endsWith(".md")) {
      errors.push(`${name}: Markdown target was not indexed: ${href}`);
    }
  }
}

let adrCount = 0;
for (const [adrDirectory, prefix, guides] of [
  [
    "docs/adr/",
    "ADR",
    ["README.md", "AGENTS.md", "authoring.md", "template.md"],
  ],
  ["docs/project/adr/", "PADR", ["README.md", "AGENTS.md"]],
] as const) {
  const indexName = `${adrDirectory}README.md`;
  const adrIndex = documents.get(indexName);
  const adrIds = new Set<string>();
  for (const [name, document] of documents) {
    if (!name.startsWith(adrDirectory)) continue;
    const filename = name.slice(adrDirectory.length);
    if (guides.some((guide) => filename === guide)) continue;
    const match = adrName.exec(filename);
    if (!match) {
      errors.push(
        `${name}: invalid ${prefix} filename, expected NNNN-short-title.md`,
      );
      continue;
    }
    adrCount += 1;
    const id = match[1];
    if (adrIds.has(id))
      errors.push(`${name}: duplicate ${prefix} identifier ${id}`);
    adrIds.add(id);
    if (!new RegExp(`^${prefix}-${id}: .+`).test(document.title))
      errors.push(`${name}: title does not match ${prefix} identifier`);
    if (
      !/^\*\*Status:\*\* (proposed|accepted|rejected|superseded|deprecated)\s*$/m.test(
        document.metadata,
      )
    ) {
      errors.push(`${name}: missing or invalid ADR status`);
    }
    if (!/^\*\*Date:\*\* \d{4}-\d{2}-\d{2}\s*$/m.test(document.metadata))
      errors.push(`${name}: missing ISO ADR date`);
    for (const section of [
      "Context",
      "Decision",
      "Rationale",
      "Consequences",
    ]) {
      if (!document.sections.has(section))
        errors.push(`${name}: missing ${section} section`);
    }
    if (
      !adrIndex?.links.some(
        (link) => link.split("#", 1)[0] === path.basename(name),
      )
    ) {
      errors.push(`${name}: absent from ${indexName}`);
    }
  }
}

const visited = new Set<string>();
const queue = ["README.md"];
while (queue.length > 0) {
  const current = queue.pop();
  if (!current || visited.has(current)) continue;
  visited.add(current);
  queue.push(...(graph.get(current) ?? []));
}
for (const name of documents.keys()) {
  if (!visited.has(name) && !name.endsWith("AGENTS.md"))
    errors.push(`${name}: not reachable from README.md`);
}

if (errors.length > 0) {
  for (const error of errors)
    console.error(`Documentation validation: ${error}`);
  process.exitCode = 1;
} else {
  console.log(
    `Documentation validation passed: ${documents.size} Markdown files, ${localLinks} local links, ${adrCount} ADR records.`,
  );
}
