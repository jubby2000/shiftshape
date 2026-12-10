// check_usage: reads a TSX snippet and reports Shiftshape misuse and raw HTML that has a
// Shiftshape replacement. It parses only (no type checking), so it is fast and needs no project.
import { parse } from '@babel/parser';
import { coreExports, props } from './data';

export interface Issue {
  severity: 'error' | 'warning' | 'info';
  line: number;
  column: number;
  message: string;
  fix?: string;
}

/* Raw elements that have a Shiftshape part. */
const htmlHints: Record<string, string> = {
  button: 'Use <Button> (or <IconButton> for an icon only). It brings press states, focus ring and the theme look.',
  a: 'Use <Link>, or <Button href> for a link that looks like a button.',
  input: 'Use <TextField>, <SearchField>, <NumberField>, <Checkbox>, <Switch> or <Slider> for the input type.',
  textarea: 'Use <TextField isMultiline>.',
  select: 'Use <Select> (or <ComboBox> to type and filter).',
  h1: 'Use <Heading level={1}>.', h2: 'Use <Heading level={2}>.', h3: 'Use <Heading level={3}>.',
  h4: 'Use <Heading level={4}>.', h5: 'Use <Heading level={5}>.', h6: 'Use <Heading level={6}>.',
  p: 'Use <Text as="p">.',
  ul: 'Use <BulletList> for text bullets, or <List> for interactive rows.',
  ol: 'Use <BulletList ordered>.',
  dl: 'Use <DescriptionList>.',
  pre: 'Use <CodeBlock code={...}>.',
  table: 'Use <Table columns rows>.',
  hr: 'Use <Separator>.',
  details: 'Use <Disclosure> (one section) or <Accordion> (several).',
  progress: 'Use <ProgressBar> (task progress) or <Meter> (a level in a range).',
  dialog: 'Use <Dialog> (or <Sheet>).',
  label: 'Field components take a label prop; you rarely need <label>.',
  form: 'A <form> is fine. Put the fields in <Column role="form"> for form spacing.',
};
const layoutTags = new Set(['div', 'section', 'article', 'aside', 'header', 'footer', 'main', 'nav', 'span']);

/* Props every component accepts besides its own. */
const always = new Set(['key', 'children']);
const refOk = new Set(['Box', 'Row', 'Column', 'Grid', 'Container', 'Button']);
const values = new Set(coreExports.values);

type Node = { type: string; loc?: { start: { line: number; column: number } }; [k: string]: unknown };

function walk(n: unknown, visit: (n: Node) => void) {
  if (!n || typeof n !== 'object') return;
  if (Array.isArray(n)) return n.forEach((c) => walk(c, visit));
  const node = n as Node;
  if (typeof node.type === 'string') visit(node);
  for (const k of Object.keys(node)) if (k !== 'loc' && k !== 'start' && k !== 'end') walk(node[k], visit);
}

/** String literal members of a union type like "'primary' | 'secondary'" (empty when not a pure literal union). */
function literals(type: string): string[] {
  const parts = type.split('|').map((p) => p.trim());
  if (!parts.every((p) => /^'[^']*'$/.test(p))) return [];
  return parts.map((p) => p.slice(1, -1));
}

function jsxName(n: Node): string {
  const name = n.name as Node;
  if (name.type === 'JSXIdentifier') return name.name as string;
  if (name.type === 'JSXMemberExpression') return `${jsxName({ type: 'x', name: name.object } as Node)}.${(name.property as Node).name}`;
  return '';
}

export function checkUsage(code: string): { issues: Issue[]; summary: string } {
  const issues: Issue[] = [];
  let ast: unknown;
  // A bare JSX snippet is wrapped so it parses.
  const wrapped = !/^\s*(import|export|const|function|let|'use client'|"use client")/m.test(code);
  const src = wrapped ? `const __snippet = (<>\n${code}\n</>);` : code;
  const lineShift = wrapped ? 1 : 0;
  try {
    ast = parse(src, { sourceType: 'module', plugins: ['jsx', 'typescript'], errorRecovery: true });
  } catch (e) {
    const err = e as { loc?: { line: number; column: number }; message: string };
    return {
      issues: [{ severity: 'error', line: (err.loc?.line ?? 1) - lineShift, column: err.loc?.column ?? 0, message: `Does not parse: ${err.message}` }],
      summary: 'The code does not parse.',
    };
  }
  const at = (n: Node) => ({ line: (n.loc?.start.line ?? 1) - lineShift, column: (n.loc?.start.column ?? 0) + 1 });

  // Imports from @shiftshape/core, and names imported from elsewhere that shadow ours.
  const importedFromCore = new Set<string>();
  const importedElsewhere = new Set<string>();
  let hasCoreImport = false;
  walk(ast, (n) => {
    if (n.type !== 'ImportDeclaration') return;
    const from = (n.source as Node).value as string;
    for (const s of n.specifiers as Node[]) {
      const local = (s.local as Node).name as string;
      if (from === '@shiftshape/core') {
        hasCoreImport = true;
        importedFromCore.add(local);
        const imported = s.type === 'ImportSpecifier' ? ((s.imported as Node).name as string) : local;
        if (s.importKind !== 'type' && n.importKind !== 'type' && !values.has(imported) && /^[A-Z]/.test(imported)) {
          issues.push({ severity: 'error', ...at(s), message: `@shiftshape/core has no export named ${imported}.`, fix: 'Run list_components to see what exists.' });
        }
      } else importedElsewhere.add(local);
    }
  });

  // Components the file defines itself (function Container() {...}) are not ours.
  const local = new Set<string>();
  walk(ast, (n) => {
    if ((n.type === 'FunctionDeclaration' || n.type === 'ClassDeclaration') && n.id) local.add((n.id as Node).name as string);
    if (n.type === 'VariableDeclarator' && (n.id as Node).type === 'Identifier') local.add((n.id as Node).name as string);
  });

  walk(ast, (n) => {
    if (n.type !== 'JSXOpeningElement') return;
    const name = jsxName(n);
    const attrs = (n.attributes as Node[]).filter((a) => a.type === 'JSXAttribute');
    const attrName = (a: Node) => {
      const nm = a.name as Node;
      return nm.type === 'JSXNamespacedName' ? `${(nm.namespace as Node).name}:${(nm.name as Node).name}` : (nm.name as string);
    };
    const parentHasChildren = !(n.selfClosing as boolean);

    // Raw HTML.
    if (/^[a-z]/.test(name)) {
      if (htmlHints[name]) issues.push({ severity: name === 'form' || name === 'label' ? 'info' : 'warning', ...at(n), message: `Raw <${name}>.`, fix: htmlHints[name] });
      else if (layoutTags.has(name) && attrs.some((a) => attrName(a) === 'className' || attrName(a) === 'style')) {
        issues.push({
          severity: 'info',
          ...at(n),
          message: `Styled <${name}> for layout.`,
          fix: 'Row, Column, Grid and Box take named spacing steps from the theme (gap, padding, radius). Use <Surface> for a card-like panel.',
        });
      }
      return;
    }

    // Shiftshape components.
    const base = name.split('.')[0];
    if (importedElsewhere.has(base) || (local.has(base) && !importedFromCore.has(base))) return;
    if (name === 'Icon') {
      for (const a of attrs) {
        const v = a.value as Node | null;
        const lit = v?.type === 'StringLiteral' ? (v.value as string) : undefined;
        if (attrName(a) === 'name' && lit !== undefined && !coreExports.iconNames.includes(lit)) {
          issues.push({ severity: 'error', ...at(a), message: `No icon named "${lit}".`, fix: `Icons: ${coreExports.iconNames.join(', ')}.` });
        }
      }
      return;
    }
    const entry = props[name];
    if (!entry) return;
    if (hasCoreImport && !importedFromCore.has(name) && values.has(name)) {
      issues.push({ severity: 'warning', ...at(n), message: `<${name}> is used but not imported from @shiftshape/core.`, fix: `import { ${name} } from '@shiftshape/core';` });
    }
    const known = new Map(entry.props.map((p) => [p.name, p]));
    const given = new Set<string>();
    for (const a of attrs) {
      const an = attrName(a);
      given.add(an);
      if (always.has(an)) continue;
      if (an === 'ref' && (refOk.has(name) || known.has('ref'))) continue;
      if ((an === 'className' || an === 'style') && !known.has(an)) {
        issues.push({
          severity: 'error',
          ...at(a),
          message: `<${name}> takes no ${an}: themes own the inside of components.`,
          fix: 'Lay it out with a wrapper (<Box>, <Row>, <Column>, <Grid>) and their props instead.',
        });
        continue;
      }
      const p = known.get(an);
      if (!p) {
        issues.push({
          severity: 'error',
          ...at(a),
          message: `<${name}> has no prop "${an}".`,
          fix: `Props: ${[...known.keys()].join(', ')}.`,
        });
        continue;
      }
      // Literal union values.
      const allowed = literals(p.type.replace(/\s*\|\s*undefined$/, ''));
      const v = a.value as Node | null;
      let lit: string | undefined;
      if (v?.type === 'StringLiteral') lit = v.value as string;
      else if (v?.type === 'JSXExpressionContainer' && (v.expression as Node).type === 'StringLiteral') lit = (v.expression as Node).value as string;
      if (lit !== undefined && allowed.length && !allowed.includes(lit)) {
        issues.push({ severity: 'error', ...at(a), message: `${name} ${an}="${lit}" is not a valid value.`, fix: `Use one of: ${allowed.map((x) => `'${x}'`).join(', ')}.` });
      }
      if (lit !== undefined && p.type.trim() === 'boolean') {
        issues.push({ severity: 'error', ...at(a), message: `${name} ${an} is a boolean; "${lit}" is a string.`, fix: `Write ${an} or ${an}={${lit === 'false' ? 'false' : 'true'}}.` });
      }
    }
    const spread = (n.attributes as Node[]).some((a) => a.type === 'JSXSpreadAttribute');
    if (!spread) {
      for (const p of entry.props) {
        if (!p.required || given.has(p.name)) continue;
        if (p.name === 'children' && parentHasChildren) continue;
        issues.push({ severity: 'error', ...at(n), message: `<${name}> needs the "${p.name}" prop (${p.type}).`, fix: p.description.split('\n')[0] });
      }
    }
  });

  issues.sort((a, b) => a.line - b.line || a.column - b.column);
  const count = (s: Issue['severity']) => issues.filter((i) => i.severity === s).length;
  const summary = issues.length
    ? `${count('error')} error(s), ${count('warning')} warning(s), ${count('info')} note(s).`
    : 'No problems found.';
  return { issues, summary };
}
