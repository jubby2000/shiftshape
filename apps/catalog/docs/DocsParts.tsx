'use client';
/**
 * Catalog documentation chrome: code blocks, props tables, type glossary.
 * Not themed (neutral panels), so it reads the same over every theme and backdrop.
 * Data comes from apps/catalog/generated/*.json (scripts/gen-docs.mjs).
 */
import { createContext, useContext, useState, type ReactNode } from 'react';
import propsJson from '../generated/props.json';
import snippetsJson from '../generated/snippets.json';
import typesJson from '../generated/types.json';

export interface PropDoc {
  name: string;
  type: string;
  required: boolean;
  description: string;
  default?: string;
}
export interface ComponentDoc {
  interface: string;
  description: string;
  props: PropDoc[];
}
type TypeDoc = { kind: 'alias'; description: string; type: string } | { kind: 'interface'; description: string; props: PropDoc[] };

export const propsDocs = propsJson as Record<string, ComponentDoc>;
export const snippets = snippetsJson as Record<string, Record<string, string>>;
export const typeDocs = typesJson as Record<string, TypeDoc>;

/** Which demo page is rendering, so <Section> can find its snippet. */
export const DemoNameContext = createContext<string>('');
export const useDemoName = () => useContext(DemoNameContext);

const panel = 'rounded-lg border border-neutral-200 bg-white text-neutral-900 shadow-sm';

export function CodeBlock({ code, label }: { code: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className={`${panel} overflow-hidden text-[12.5px]`}>
      <div className="flex items-center justify-between border-b border-neutral-100 bg-neutral-50 px-3 py-1.5 font-mono text-[11px] text-neutral-500">
        <span>{label ?? 'tsx'}</span>
        <button
          className="rounded px-1.5 py-0.5 hover:bg-neutral-200 hover:text-neutral-900"
          onClick={() => {
            void navigator.clipboard?.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 1200);
          }}
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto p-3 font-mono leading-relaxed"><code>{code}</code></pre>
    </div>
  );
}

/** "Show code" toggle under a demo section. */
export function SectionCode({ title }: { title: string }) {
  const name = useDemoName();
  const code = snippets[name]?.[title];
  const [open, setOpen] = useState(false);
  if (!code) return null;
  return (
    <div className="mt-3">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="rounded border border-neutral-300/60 bg-white/70 px-2 py-0.5 font-mono text-[11px] text-neutral-600 backdrop-blur hover:bg-white hover:text-neutral-900"
      >
        {open ? 'Hide code' : 'Show code'}
      </button>
      {open && (
        <div className="mt-2 max-w-3xl">
          <CodeBlock code={code} />
        </div>
      )}
    </div>
  );
}

function Prose({ text }: { text: string }) {
  if (!text) return <span className="text-neutral-400">—</span>;
  // Render `code` spans and keep line breaks from the JSDoc.
  return (
    <>
      {text.split('\n').map((line, i) => (
        <span key={i} className="block">
          {line.split(/(`[^`]+`)/).map((part, j) =>
            part.startsWith('`') ? (
              <code key={j} className="rounded bg-neutral-100 px-1 font-mono text-[11.5px]">{part.slice(1, -1)}</code>
            ) : (
              part
            ),
          )}
        </span>
      ))}
    </>
  );
}

export function PropsTable({ name }: { name: string }) {
  const doc = propsDocs[name];
  if (!doc) return null;
  return (
    <section className="mt-16" id="api">
      <h2 className="mb-1 font-mono text-[11px] uppercase tracking-[0.12em] opacity-60">API</h2>
      <div className="mt-4 flex flex-col gap-4">
        <CodeBlock code={`import { ${name} } from '@shapeshift/core';`} label="import" />
        <div className={`${panel} overflow-x-auto`}>
          <div className="border-b border-neutral-100 px-4 py-3 text-[13px]">
            <code className="font-mono text-[12px] font-semibold">{doc.interface}</code>
            {doc.description && <div className="mt-1 text-neutral-600"><Prose text={doc.description} /></div>}
          </div>
          <table className="w-full border-collapse text-left text-[12.5px]">
            <thead className="bg-neutral-50 text-[11px] uppercase tracking-wider text-neutral-500">
              <tr>
                <th className="px-4 py-2 font-medium">Prop</th>
                <th className="px-4 py-2 font-medium">Type</th>
                <th className="px-4 py-2 font-medium">Default</th>
                <th className="px-4 py-2 font-medium">Description</th>
              </tr>
            </thead>
            <tbody>
              {doc.props.map((p) => (
                <tr key={p.name} className="border-t border-neutral-100 align-top">
                  <td className="whitespace-nowrap px-4 py-2 font-mono text-[12px]">
                    {p.name}
                    {p.required && <span className="ml-1 text-red-600" title="Required">*</span>}
                  </td>
                  <td className="px-4 py-2 font-mono text-[11.5px] text-violet-700"><TypeText text={p.type} /></td>
                  <td className="whitespace-nowrap px-4 py-2 font-mono text-[11.5px] text-neutral-600">{p.default ?? '—'}</td>
                  <td className="min-w-[240px] px-4 py-2 text-neutral-700"><Prose text={p.description} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="font-mono text-[11px] opacity-60">
          Generated from packages/core/src/
          {doc.interface === 'AppShellProps'
            ? 'app-shell.tsx'
            : ['BoxProps', 'RowProps', 'ColumnProps', 'GridProps', 'ContainerProps'].includes(doc.interface)
              ? 'layout.tsx'
              : 'contract.ts'}
          . <span className="text-red-600">*</span> required.
        </p>
      </div>
    </section>
  );
}

/** Links shared type names (Space, Item...) to the glossary on the Types page. */
function TypeText({ text }: { text: string }) {
  const names = Object.keys(typeDocs);
  const parts = text.split(new RegExp(`\\b(${names.join('|')})\\b`));
  return (
    <>
      {parts.map((part, i) =>
        names.includes(part) ? (
          <a key={i} href={`/Types#${part}`} className="underline decoration-dotted underline-offset-2 hover:text-violet-900">
            {part}
          </a>
        ) : (
          part
        ),
      )}
    </>
  );
}

export function TypeGlossary() {
  return (
    <div className="flex flex-col gap-4">
      {Object.entries(typeDocs).map(([name, t]) => (
        <div key={name} id={name} className={`${panel} scroll-mt-20`}>
          <div className="px-4 py-3">
            <code className="font-mono text-[13px] font-semibold">{name}</code>
            {t.description && <div className="mt-1 text-[13px] text-neutral-600"><Prose text={t.description} /></div>}
            {t.kind === 'alias' && <pre className="mt-2 whitespace-pre-wrap font-mono text-[12px] text-violet-700">{t.type}</pre>}
          </div>
          {t.kind === 'interface' && (
            <table className="w-full border-collapse text-left text-[12.5px]">
              <tbody>
                {t.props.map((p) => (
                  <tr key={p.name} className="border-t border-neutral-100 align-top">
                    <td className="whitespace-nowrap px-4 py-2 font-mono text-[12px]">{p.name}{p.required && <span className="ml-1 text-red-600">*</span>}</td>
                    <td className="px-4 py-2 font-mono text-[11.5px] text-violet-700">{p.type}</td>
                    <td className="px-4 py-2 text-neutral-700"><Prose text={p.description} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ))}
    </div>
  );
}

/** Long-form docs page wrapper: neutral prose panel. */
export function DocPage({ children }: { children: ReactNode }) {
  return <article className={`${panel} max-w-3xl px-8 py-8 text-[14.5px] leading-relaxed`}>{children}</article>;
}
