/**
 * Generates the catalog's API docs from source, so docs never drift:
 *   apps/catalog/generated/props.json    props of every component, from contract.ts / layout.tsx
 *   apps/catalog/generated/snippets.json code of every <Section> in apps/catalog/demos/*.tsx
 *
 * Run: node scripts/gen-docs.mjs   (the catalog runs it before dev and build)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const contractFile = path.join(root, 'packages/core/src/contract.ts');
const layoutFile = path.join(root, 'packages/core/src/layout.tsx');
const demosDir = path.join(root, 'apps/catalog/demos');
const outDir = path.join(root, 'apps/catalog/generated');

/* ------------------------------------------------------------------ props */

const shellFile = path.join(root, 'packages/core/src/app-shell.tsx');
const compositesFile = path.join(root, 'packages/core/src/composites.tsx');
const program = ts.createProgram([contractFile, layoutFile, shellFile, compositesFile], {
  jsx: ts.JsxEmit.Preserve,
  strict: true,
  skipLibCheck: true,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  module: ts.ModuleKind.ESNext,
  target: ts.ScriptTarget.ES2022,
});
const checker = program.getTypeChecker();

function docOf(symbol) {
  return ts.displayPartsToString(symbol.getDocumentationComment(checker)).trim();
}

/** "Default 'sm'." / "Default true." in the comment -> default value text. */
function defaultOf(doc) {
  // Literal defaults only: 'text', "text", numbers, true/false. "Defaults to the theme's
  // convention" is prose, shown in the description, not in the Default column.
  const m = doc.match(/\bDefault(?: is)?:?\s+('[^']*'|"[^"]*"|-?\d+(?:\.\d+)?|true|false)(?=[.\s]|$)/);
  return m ? m[1] : undefined;
}

/** Spell out aliases of literal unions (Size, Space, Radius...) so readers see the values. */
function expandLiteralAlias(t, force = false) {
  const parts = t.isUnion() ? t.types : [t];
  if (!parts.every((p) => p.isStringLiteral() || p.isNumberLiteral() || (p.flags & ts.TypeFlags.BooleanLiteral))) return undefined;
  if (!force && !t.aliasSymbol && !parts.some((p) => p.aliasSymbol)) return undefined;
  const order = ['none', '3xs', '2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', 'full'];
  const rank = (v) => (order.includes(v) ? order.indexOf(v) : 100);
  const sorted = [...parts].sort((a, b) => (a.isStringLiteral() && b.isStringLiteral() ? rank(a.value) - rank(b.value) : 0));
  const vals = sorted.map((p) => (p.isStringLiteral() ? `'${p.value}'` : p.isNumberLiteral() ? String(p.value) : checker.typeToString(p)));
  // true | false -> boolean
  if (vals.includes('true') && vals.includes('false')) return undefined;
  return vals.join(' | ');
}

function propsOf(type, decl) {
  return checker
    .getPropertiesOfType(type)
    .map((p) => {
      const d = p.valueDeclaration ?? p.declarations?.[0];
      const t = checker.getTypeOfSymbolAtLocation(p, d ?? decl);
      const optional = (p.flags & ts.SymbolFlags.Optional) !== 0;
      const shown = optional ? checker.getNonNullableType(t) : t;
      // Prefer the source annotation (keeps ReactNode, callback signatures and alias
      // names readable); only spell out aliases of literal unions.
      const source = d && d.type ? d.type.getText() : undefined;
      let typeText =
        expandLiteralAlias(shown) ??
        source ??
        checker.typeToString(shown, decl, ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseSingleQuotesForStringLiteralType);
      typeText = typeText.replace(/\s+/g, ' ');
      typeText = typeText.replace(/\bimport\("[^"]+"\)\./g, '');
      const doc = docOf(p);
      return { name: p.getName(), type: typeText, required: !optional, description: doc, default: defaultOf(doc) };
    })
    .sort((a, b) => Number(b.required) - Number(a.required));
}

function interfaceInFile(file, name) {
  const sf = program.getSourceFile(file);
  let found;
  ts.forEachChild(sf, (n) => {
    if ((ts.isInterfaceDeclaration(n) || ts.isTypeAliasDeclaration(n)) && n.name.text === name) found = n;
  });
  return found;
}

const props = {};
// Contract components: read ComponentPropsMap so the names match the registry exactly.
const map = interfaceInFile(contractFile, 'ComponentPropsMap');
for (const m of map.members) {
  const name = m.name.getText();
  const t = checker.getTypeAtLocation(m);
  const ref = m.type.getText();
  const decl = interfaceInFile(contractFile, ref);
  props[name] = {
    interface: ref,
    description: decl ? docOf(checker.getSymbolAtLocation(decl.name)) : '',
    props: propsOf(t, m),
  };
}
// Theme-neutral core components (layout primitives, AppShell).
for (const [name, iface, file] of [
  ['Box', 'BoxProps', layoutFile], ['Row', 'RowProps', layoutFile], ['Column', 'ColumnProps', layoutFile],
  ['Grid', 'GridProps', layoutFile], ['Container', 'ContainerProps', layoutFile], ['AppShell', 'AppShellProps', shellFile],
  ['Stat', 'StatProps', compositesFile], ['Timeline', 'TimelineProps', compositesFile],
  ['ColorSchemeToggle', 'ColorSchemeToggleProps', compositesFile], ['FileField', 'FileFieldProps', compositesFile],
  ['CodeBlock', 'CodeBlockProps', compositesFile], ['BulletList', 'BulletListProps', compositesFile],
  ['DescriptionList', 'DescriptionListProps', compositesFile], ['Disclosure', 'DisclosureProps', compositesFile],
]) {
  const decl = interfaceInFile(file, iface);
  props[name] = {
    interface: iface,
    description: docOf(checker.getSymbolAtLocation(decl.name)),
    props: propsOf(checker.getTypeAtLocation(decl), decl),
  };
}
props.Spacer = {
  interface: '{ size?: Space }',
  description: 'Flexible gap inside Row / Column: pushes siblings apart. With size, a fixed gap.',
  props: [{ name: 'size', type: "'none' | '3xs' | '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl'", required: false, description: 'Fixed gap instead of a flexible one.' }],
};

/* ------------------------------------- drift guard: runtime vs documented defaults */

{
  const file = path.join(root, 'packages/core/src/components.tsx');
  const sf = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const runtime = {};
  ts.forEachChild(sf, (n) => {
    if (!ts.isVariableStatement(n)) return;
    for (const d of n.declarationList.declarations) {
      if (d.name.getText(sf) !== 'contractDefaults' || !d.initializer || !ts.isObjectLiteralExpression(d.initializer)) continue;
      for (const comp of d.initializer.properties) {
        const cname = comp.name.getText(sf);
        runtime[cname] = {};
        for (const pr of comp.initializer.properties) runtime[cname][pr.name.getText(sf).replace(/^'|'$/g, '')] = pr.initializer.getText(sf);
      }
    }
  });
  const norm = (v) => v.replace(/^"(.*)"$/, "'$1'");
  const problems = [];
  for (const [cname, doc] of Object.entries(props)) {
    if (!map.members.some((m) => m.name.getText() === cname)) continue; // layout primitives handled in layout.tsx
    for (const p of doc.props) {
      const r = runtime[cname]?.[p.name];
      if (p.default && r === undefined) problems.push(`${cname}.${p.name}: documented Default ${p.default}, missing from contractDefaults`);
      else if (p.default && norm(r) !== norm(p.default)) problems.push(`${cname}.${p.name}: documented ${p.default}, runtime ${r}`);
    }
    for (const k of Object.keys(runtime[cname] ?? {})) {
      const p = doc.props.find((x) => x.name === k);
      if (!p?.default) problems.push(`${cname}.${k}: in contractDefaults but its comment has no "Default X."`);
    }
  }
  if (problems.length) {
    console.error('gen-docs: contract defaults out of sync:\n  ' + problems.join('\n  '));
    process.exit(1);
  }
}

/* ----------------------------------------------------- shared type glossary */

const glossaryNames = [
  ['Size', contractFile], ['Tone', contractFile], ['TextTone', contractFile], ['Key', contractFile],
  ['Item', contractFile], ['DateRange', contractFile], ['TableColumn', contractFile], ['TreeNode', contractFile],
  ['ToastOptions', contractFile], ['Space', layoutFile], ['Radius', layoutFile], ['ContainerSize', layoutFile], ['ColumnWidth', layoutFile],
];
const types = {};
for (const [name, file] of glossaryNames) {
  const decl = interfaceInFile(file, name);
  if (!decl) continue;
  const sym = checker.getSymbolAtLocation(decl.name);
  const t = checker.getDeclaredTypeOfSymbol(sym);
  types[name] = ts.isInterfaceDeclaration(decl)
    ? { kind: 'interface', description: docOf(sym), props: propsOf(t, decl) }
    : { kind: 'alias', description: docOf(sym), type: expandLiteralAlias(t, true) ?? decl.type.getText().replace(/\s+/g, ' ') };
}

/* --------------------------------------------------------------- snippets */

function dedent(text) {
  const lines = text.replace(/^\s*\n/, '').replace(/\n\s*$/, '').split('\n');
  const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
  return lines.map((l) => l.slice(indent)).join('\n');
}

const snippets = {};
for (const file of fs.readdirSync(demosDir).filter((f) => f.endsWith('.tsx'))) {
  const name = file.replace(/\.tsx$/, '');
  const src = fs.readFileSync(path.join(demosDir, file), 'utf8');
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const out = {};
  const visit = (n) => {
    if (ts.isJsxElement(n) && n.openingElement.tagName.getText(sf) === 'Section') {
      const title = n.openingElement.attributes.properties.find((a) => ts.isJsxAttribute(a) && a.name.getText(sf) === 'title');
      const init = title?.initializer;
      const key = init && ts.isStringLiteral(init) ? init.text : undefined;
      if (key) out[key] = dedent(src.slice(n.openingElement.end, n.closingElement.getStart(sf)));
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  if (Object.keys(out).length) snippets[name] = out;
}

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'props.json'), JSON.stringify(props, null, 2) + '\n');
fs.writeFileSync(path.join(outDir, 'types.json'), JSON.stringify(types, null, 2) + '\n');
fs.writeFileSync(path.join(outDir, 'snippets.json'), JSON.stringify(snippets, null, 2) + '\n');
console.log(`gen-docs: ${Object.keys(props).length} components, ${Object.values(snippets).reduce((n, s) => n + Object.keys(s).length, 0)} snippets`);
