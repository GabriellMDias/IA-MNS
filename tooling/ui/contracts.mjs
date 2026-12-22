import path from "node:path";
import ts from "typescript";

// Metadata may use the catalog's unquoted notation for string literal unions.
// All other types are read in the declaring module's TypeScript scope.
function typeExpression(row) {
  const type = row.type.replace(/ \(optional\)$/, "").trim();
  if (type === "ReactNode") return 'import("react").ReactNode';
  if (/^[a-z][\w-]*(\s*\|\s*[a-z][\w-]*)+$/.test(type)) {
    const words = type.split(/\s*\|\s*/);
    if (
      !words.some((word) =>
        /^(string|number|boolean|bigint|object|symbol|any|unknown|never|true|false|null|undefined|void)$/.test(
          word,
        ),
      )
    )
      return words.map((word) => JSON.stringify(word)).join(" | ");
  }
  return type;
}

function snippet(component, code) {
  // A complete module owns its imports. Legacy JSX fragments receive only
  // the documented component and can contain multiple sibling elements.
  const parsed = ts.createSourceFile(
    "snippet.tsx",
    code,
    ts.ScriptTarget.Latest,
  );
  if (ts.isExternalModule(parsed)) return code;
  const filename = path.posix.basename(component.source);
  const imported =
    component.exportName === "default"
      ? component.name
      : "{ " + component.exportName + " as " + component.name + " }";
  return (
    "import " +
    imported +
    " from " +
    JSON.stringify("./" + filename) +
    ";\nexport const example = <>\n" +
    code +
    "\n</>;"
  );
}

function diagnosticText(diagnostic) {
  return ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n");
}

// One in-memory overlay lets the checker resolve imported props, inherited
// native fields and examples with the actual web project's compiler settings.
// The overlay is never executed, written to the checkout or sent to the portal.
export function checkContracts(root, sources, components) {
  const web = path.resolve(root, "apps/web");
  const config = ts.readConfigFile(
    path.join(web, "tsconfig.json"),
    ts.sys.readFile,
  );
  if (config.error) throw new Error(diagnosticText(config.error));
  const settings = ts.convertCompilerOptionsFromJson(
    config.config.compilerOptions,
    web,
  );
  if (settings.errors.length)
    throw new Error(diagnosticText(settings.errors[0]));
  const options = { ...settings.options, allowJs: true, noEmit: true };
  const host = ts.createCompilerHost(options);
  const aliases = new Map();
  const overlay = new Map();
  const examples = new Map();
  const errors = [];
  const filename = (source) => ts.sys.resolvePath(path.resolve(root, source));
  let serial = 0;

  for (const component of components) {
    if (component.draft !== undefined && component.draft !== false)
      errors.push(
        component.id +
          " is a draft. Review its metadata and example, then remove draft in " +
          component.metadataSource,
      );
    const file = filename(component.source);
    if (!overlay.has(file)) overlay.set(file, sources.get(component.source));
    for (const row of component.props) {
      if (/^(?:…|\.\.\.)/.test(row.name)) continue;
      const name = "__UiDocumentedType" + ++serial;
      const alias = "export type " + name + " = " + typeExpression(row) + ";";
      const parsed = ts.createSourceFile(
        "prop.ts",
        alias,
        ts.ScriptTarget.Latest,
      );
      if (parsed.parseDiagnostics.length || parsed.statements.length !== 1) {
        errors.push(
          component.id + "." + row.name + " needs a valid TypeScript type",
        );
        continue;
      }
      aliases.set(row, name);
      overlay.set(file, overlay.get(file) + "\n" + alias + "\n");
    }
    for (const example of component.examples) {
      if (example.source || !example.code) continue;
      const name = filename(
        path.posix.dirname(component.source) +
          "/__uiExample" +
          ++serial +
          ".tsx",
      );
      if (/@ts-(ignore|expect-error|nocheck)/.test(example.code))
        errors.push(example.id + " must not disable TypeScript checks");
      examples.set(name, example.id);
      overlay.set(name, snippet(component, example.code));
    }
  }
  const exists = host.fileExists;
  host.fileExists = (name) =>
    overlay.has(ts.sys.resolvePath(name)) || exists(name);
  const read = host.readFile;
  host.readFile = (name) => overlay.get(ts.sys.resolvePath(name)) ?? read(name);
  const program = ts.createProgram([...overlay.keys()], options, host);
  const checker = program.getTypeChecker();
  const typeAliases = new Map();
  for (const [name] of overlay) {
    const file = program.getSourceFile(name);
    const example = examples.get(name);
    const source = path.relative(root, name).split(path.sep).join("/");
    const start = example ? 0 : sources.get(source).length;
    const diagnostics = [
      ...program.getSyntacticDiagnostics(file),
      ...program.getSemanticDiagnostics(file),
    ];
    for (const diagnostic of diagnostics) {
      if (diagnostic.start >= start)
        errors.push((example ?? source) + " " + diagnosticText(diagnostic));
    }
    for (const node of file.statements)
      if (
        !example &&
        node.getStart(file) >= start &&
        ts.isTypeAliasDeclaration(node)
      )
        typeAliases.set(node.name.text, checker.getTypeFromTypeNode(node.type));
  }

  const owned = (declaration) => {
    const relative = path.relative(web, declaration.getSourceFile().fileName);
    return relative.startsWith("src" + path.sep);
  };
  for (const component of components) {
    const file = program.getSourceFile(filename(component.source));
    const module = checker.getSymbolAtLocation(file);
    const exported =
      module &&
      checker
        .getExportsOfModule(module)
        .find((entry) => entry.name === component.exportName);
    const type = exported && checker.getTypeOfSymbolAtLocation(exported, file);
    const signatures = type?.getCallSignatures().length
      ? type.getCallSignatures()
      : type?.getConstructSignatures();
    if (!signatures?.length) {
      errors.push(component.id + " has no checkable React component signature");
      continue;
    }
    // Inspect every variant. A discriminated union's common properties alone
    // would miss fields such as a reason that only exists in the error state.
    const variants = (type) => (type.isUnion() ? type.types : [type]);
    const branches = signatures.flatMap((signature) => {
      const parameter = signature.getParameters()[0];
      if (!parameter) return [[]];
      const props = checker.getTypeOfSymbolAtLocation(parameter, file);
      return variants(props.getNonNullableType()).map((part) =>
        part.getProperties(),
      );
    });
    const fields = Map.groupBy(branches.flat(), (symbol) => symbol.name);
    for (const [name, symbols] of fields)
      if (
        symbols.some((symbol) => symbol.declarations?.some(owned)) &&
        !component.props.some((row) => row.name === name)
      )
        errors.push(
          component.id + "." + name + " is missing prop documentation",
        );
    for (const row of component.props) {
      if (!aliases.has(row)) continue;
      const label = component.id + "." + row.name;
      const symbols = fields.get(row.name);
      if (!symbols) {
        errors.push(label + " is not a component prop");
        continue;
      }
      const optional =
        symbols.length < branches.length ||
        symbols.some((symbol) => symbol.flags & ts.SymbolFlags.Optional);
      if (
        row.required === optional ||
        (!optional && row.type.endsWith(" (optional)"))
      )
        errors.push(label + " has incorrect requiredness");
      const actual = symbols.flatMap((symbol) =>
        variants(checker.getTypeOfSymbolAtLocation(symbol, file)),
      );
      const documented = typeAliases.get(aliases.get(row));
      if (!documented) {
        errors.push(label + " could not be checked");
        continue;
      }
      // Optional properties implicitly include undefined. Preserve nullable
      // types and all other union members when comparing the contract.
      const matches = (values, targets) =>
        values.every(
          (value) =>
            (optional && value.flags & ts.TypeFlags.Undefined) ||
            targets.some(
              (target) =>
                (value.flags & ts.TypeFlags.Any) ===
                  (target.flags & ts.TypeFlags.Any) &&
                checker.isTypeAssignableTo(value, target),
            ),
        );
      const expected = variants(documented);
      if (!matches(actual, expected) || !matches(expected, actual))
        errors.push(
          label +
            " type does not match " +
            actual.map((part) => checker.typeToString(part)).join(" | "),
        );
    }
  }
  return errors;
}
