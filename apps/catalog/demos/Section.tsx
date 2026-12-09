'use client';
import type { ReactNode } from 'react';
import { SectionCode } from '../docs/DocsParts';

/**
 * A labeled block on a demo page. Catalog chrome, not themed: it only lays
 * things out. Text color inherits from the theme root so it reads on any stage.
 * Its source is extracted by scripts/gen-docs.mjs and shown with "Show code".
 */
export function Section({
  title,
  note,
  children,
  layout = 'row',
}: {
  title: string;
  note?: string;
  children: ReactNode;
  layout?: 'row' | 'column' | 'grid' | 'block';
}) {
  const inner =
    layout === 'row'
      ? 'flex flex-wrap items-center gap-4'
      : layout === 'column'
        ? 'flex flex-col items-start gap-4'
        : layout === 'grid'
          ? 'grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-6'
          : '';
  return (
    <section className="mb-12">
      <h2 className="mb-1 font-mono text-[11px] uppercase tracking-[0.12em] opacity-60">{title}</h2>
      {note && <p className="mb-3 max-w-prose font-mono text-[11px] opacity-50">{note}</p>}
      <div className={`mt-4 ${inner}`}>{children}</div>
      <SectionCode title={title} />
    </section>
  );
}
