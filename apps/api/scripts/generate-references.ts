import {
  lstat,
  mkdir,
  readFile,
  readdir,
  rm,
  writeFile,
} from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { randomBytes } from "node:crypto";
import { configReference, parseServerConfig } from "../src/config.js";
import { generateIdentityKeys } from "../src/identity-keys.js";
import { createDatabase } from "../src/database.js";
import { publicErrorRegistry } from "../src/error-registry.js";
import { apiModules } from "../src/modules.js";
import { generateOpenApi } from "./openapi.js";
import { assertModuleRoutes } from "./route-contracts.js";
import { generateDatabaseReference } from "./database-reference.js";
import { featureReferences } from "./feature-reference.js";
import {
  assertPrismaSchemaMatchesDatabase,
  withMigratedDatabase,
} from "./migrated-database.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const features = featureReferences().map((artifact) => ({
  ...artifact,
  path: resolve(root, artifact.path),
}));
const generated = [
  ...features,
  {
    path: resolve(root, "docs/generated/api/openapi.json"),
    content: await generateOpenApi(),
  },
  {
    path: resolve(root, "docs/generated/configuration/api.md"),
    content: [
      "# API Configuration Reference",
      "",
      "<!-- Generated from apps/api/src/config.ts. Run pnpm -C apps/api references:write; do not edit. -->",
      "",
      "[Configuration policy](../../architecture/configuration.md) · [API runtime](../../../apps/api/README.md)",
      "",
      "No values are eligible for client exposure. `ORION_ENV` is always required. The three token settings are configured together. API modules that require the database or bearer authentication stay unmounted until those settings exist, and production startup fails instead.",
      "",
      "Role says why a setting is an environment variable: `bootstrap` (infrastructure, deployment or trust configuration; changed by deployment and restart), `secret` (credential or key; never exposed through an API or interface), `parameter` (installation default of an [operational parameter](../../architecture/configuration.md#operational-parameters) that owners override at run time) or `development` (local development and testing only).",
      "",
      "| Environment variable | Role | Type | Required | Default | Visibility | Classification | Secret | Purpose |",
      "| --- | --- | --- | --- | --- | --- | --- | --- | --- |",
      ...configReference.map(
        (item) =>
          `| \`${item.name}\` | ${item.role} | ${item.type.replaceAll("|", "\\|")} | ${item.required ? "yes" : "no"} | ${item.default ? `\`${item.default}\`` : "—"} | ${item.visibility} | ${item.classification} | ${item.secret ? "yes" : "no"} | ${item.purpose} |`,
      ),
      "",
    ].join("\n"),
  },
  {
    path: resolve(root, "docs/generated/api/errors.md"),
    content: [
      "# API Error Registry",
      "",
      "<!-- Generated from apps/api/src/errors.ts and composed module errors. Run pnpm -C apps/api references:write; do not edit. -->",
      "",
      "[Error contract](../../api/error-contract.md) · [API runtime](../../../apps/api/README.md)",
      "",
      "| Code | HTTP status | Category | Retryable | Public message |",
      "| --- | --- | --- | --- | --- |",
      ...Object.entries(publicErrorRegistry(apiModules)).map(
        ([code, item]) =>
          `| \`${code}\` | ${item.status} | ${item.category} | ${item.retryable ? "yes" : "no"} | ${item.message} |`,
      ),
      "",
    ].join("\n"),
  },
];

const write = process.argv[2] === "--write";
if (!write && process.argv[2] !== "--check")
  throw new Error("Expected --check or --write");
const normalizeLineEndings = (value: string) => value.replace(/\r\n?/g, "\n");

// This subtree is entirely generated. Retired variants must disappear rather
// than remaining searchable as implemented features in the portal.
async function featureFiles(directory: string): Promise<string[]> {
  const stat = await lstat(directory).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return null;
    throw error;
  });
  if (!stat) return [];
  if (stat.isSymbolicLink())
    throw new Error(`Redirected feature reference: ${directory}`);
  const files: string[] = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isSymbolicLink())
      throw new Error(`Redirected feature reference: ${path}`);
    if (entry.isDirectory()) files.push(...(await featureFiles(path)));
    else if (/\.(md|sql)$/.test(entry.name)) files.push(path);
    else
      throw new Error(
        `Unexpected file in generated feature references: ${path}`,
      );
  }
  return files;
}
for (const name of ["docs", "docs/generated"]) {
  if ((await lstat(resolve(root, name))).isSymbolicLink())
    throw new Error(`Redirected feature reference parent: ${name}`);
}
const expectedFeatures = new Set(features.map((artifact) => artifact.path));
const obsoleteFeatures = (
  await featureFiles(resolve(root, "docs/generated/features"))
).filter((path) => !expectedFeatures.has(path));
if (!write && obsoleteFeatures.length)
  throw new Error(
    "Retired feature references remain; run pnpm -C apps/api references:write",
  );
generated.push({
  path: resolve(root, "docs/generated/database/schema.md"),
  content: await withMigratedDatabase(async (runtimeUrl, migrationUrl) => {
    await assertPrismaSchemaMatchesDatabase(migrationUrl);
    const database = createDatabase(runtimeUrl);
    try {
      // Mount the conditional webhook alongside identity on the isolated
      // database, with disposable keys and no deployment configuration.
      await assertModuleRoutes(
        apiModules,
        database,
        parseServerConfig({
          ORION_ENV: "test",
          ORION_DATABASE_URL: runtimeUrl,
          IA_MNS_PUBLIC_ORIGIN: "http://localhost:5173",
          ...generateIdentityKeys(),
          IA_MNS_WHATSAPP_CHANNEL: "enabled",
          WHATSAPP_PHONE_NUMBER_ID: "123456789",
          WHATSAPP_ACCESS_TOKEN: randomBytes(32).toString("hex"),
          WHATSAPP_APP_SECRET: randomBytes(32).toString("hex"),
          WHATSAPP_VERIFY_TOKEN: randomBytes(32).toString("hex"),
          WHATSAPP_GRAPH_BASE_URL: "http://127.0.0.1:9",
        }),
      );
    } finally {
      await database.$disconnect();
    }
    return generateDatabaseReference(migrationUrl);
  }),
});
for (const artifact of generated) {
  if (write) {
    await mkdir(dirname(artifact.path), { recursive: true });
    await writeFile(artifact.path, artifact.content);
  } else {
    const actual = await readFile(artifact.path, "utf8").catch(() => "");
    if (normalizeLineEndings(actual) !== normalizeLineEndings(artifact.content))
      throw new Error(`Generated reference drift: ${artifact.path}`);
  }
}
if (write) for (const path of obsoleteFeatures) await rm(path);
