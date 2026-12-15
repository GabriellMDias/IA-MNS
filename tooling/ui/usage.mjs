import ts from "typescript";

const productSource = (name) =>
  /^apps\/web\/src\/.+\.[jt]sx?$/.test(name) &&
  !/^apps\/web\/src\/(?:documentation(?:\.tsx|\/)|generated\/)/.test(name) &&
  !/(?:\/(?:__tests__|tests?|examples|stories)\/|\.(?:d|spec|test|stories|example)\.[jt]sx?$)/.test(
    name,
  );

// Resolve imports and shadows with TypeScript. This program is built only from
// the Git-discovered snapshot, never from the caller's machine or dependencies.
function snapshot(sources) {
  const files = new Map([...sources].filter(([name]) => productSource(name)));
  const key = (name) => name.replace(/^\//, "");
  const host = {
    getCurrentDirectory: () => "/",
    getCanonicalFileName: (name) => name,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => "\n",
    getDefaultLibFileName: () => "lib.d.ts",
    fileExists: (name) => files.has(key(name)),
    readFile: (name) => files.get(key(name)),
    getSourceFile(name, target) {
      const text = files.get(key(name));
      if (text !== undefined)
        return ts.createSourceFile(key(name), text, target);
    },
  };
  return ts.createProgram(
    [...files.keys()],
    {
      noLib: true,
      noEmit: true,
      types: [],
      jsx: ts.JsxEmit.Preserve,
      allowJs: true,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ESNext,
    },
    host,
  );
}

const tag = (node) =>
  ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node);

export function inspectUi(sources, components) {
  const program = snapshot(sources);
  const checker = program.getTypeChecker();
  const references = new Map();
  const exports = new Map();
  const members = new Map();
  const errors = [];
  const warnings = [];

  function identity(symbol, seen = new Set()) {
    if (!symbol || seen.has(symbol)) return;
    seen.add(symbol);
    if (symbol.flags & ts.SymbolFlags.Alias) {
      if (checker.getTypeOnlyAliasDeclaration(symbol)) return;
      return identity(checker.getAliasedSymbol(symbol), seen);
    }
    const declaration = symbol.valueDeclaration;
    if (!declaration) return;
    // A local const alias is transparent. A wrapper or factory call is a
    // distinct component whose meaning cannot be inferred from its arguments.
    if (
      ts.isVariableDeclaration(declaration) &&
      declaration.parent.flags & ts.NodeFlags.Const
    ) {
      const value = declaration.initializer;
      if (
        value &&
        (ts.isIdentifier(value) || ts.isPropertyAccessExpression(value))
      ) {
        return identity(checker.getSymbolAtLocation(value), seen);
      }
    }
    return declaration;
  }

  for (const file of program.getSourceFiles()) {
    const name = file.fileName.replace(/^\//, "");
    const module = checker.getSymbolAtLocation(file);
    if (module) {
      for (const exported of checker.getExportsOfModule(module)) {
        const declaration = identity(exported);
        if (!declaration) continue;
        exports.set(name + "#" + exported.name, declaration);
        const label =
          exported.name === "default"
            ? (declaration.name?.text ?? "Default")
            : exported.name;
        if (!/^[A-Z]/.test(label)) continue;
        const info = members.get(declaration) ?? {
          label,
          publicUi: false,
          shared: false,
        };
        info.shared ||= name === "apps/web/src/components.tsx";
        info.publicUi ||= /\/(?:ui|components)(?:\/|\.[jt]sx?$)/.test(name);
        members.set(declaration, info);
      }
    }
    function visit(node) {
      if (tag(node)) {
        const declaration = identity(checker.getSymbolAtLocation(node.tagName));
        if (declaration) {
          if (!references.has(declaration))
            references.set(declaration, new Set());
          references.get(declaration).add(name);
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(file);
  }

  const usages = new Map();
  const documented = new Set();
  for (const component of components) {
    const declaration = exports.get(
      component.source + "#" + component.exportName,
    );
    if (declaration) documented.add(declaration);
    const files = [...(references.get(declaration) ?? [])].sort();
    usages.set(component.id, files);
    if (!files.length && component.scope !== "feature-specific")
      warnings.push(component.id + " has no static JSX usage in product code");
  }

  const names = new Map();
  for (const [declaration, { label, publicUi, shared }] of members) {
    const source = declaration.getSourceFile().fileName.replace(/^\//, "");
    const uses = references.get(declaration)?.size ?? 0;
    if (!uses && !publicUi && !documented.has(declaration)) continue;
    if (!uses && !documented.has(declaration)) {
      const type = checker.getTypeAtLocation(declaration);
      if (
        !type.getCallSignatures().length &&
        !type.getConstructSignatures().length &&
        !ts.isCallExpression(
          declaration.initializer ?? declaration.expression ?? declaration,
        )
      )
        continue;
    }
    const previous = names.get(label);
    if (previous)
      warnings.push(
        "Possible duplicate " + label + " in " + previous + " and " + source,
      );
    else names.set(label, source);
    if (documented.has(declaration)) continue;
    const reason = ts
      .getJSDocTags(declaration)
      .find((entry) => entry.tagName.text === "uiPrivate");
    if (reason && !ts.getTextOfJSDocComment(reason.comment)?.trim())
      errors.push(source + " " + label + " needs a reason for @uiPrivate");
    if (shared || uses > 1 || (publicUi && !reason))
      errors.push(
        source +
          " " +
          label +
          " needs component metadata in components.docs.json",
      );
  }
  return { usages, errors, warnings };
}

export function getComponentUsages(sources, components) {
  return inspectUi(sources, components).usages;
}
