'use client';
import { useState } from 'react';
import { Breadcrumbs, NavBar, List, Icon, type Key } from '@shiftshape/core';
import { Section } from './Section';

const tree: Record<string, { label: string; children: string[] }> = {
  root: { label: 'My Drive', children: ['clients'] },
  clients: { label: 'Clients', children: ['acme'] },
  acme: { label: 'Acme Corp', children: ['contracts'] },
  contracts: { label: 'Contracts', children: [] },
};

export default function BreadcrumbsDemo() {
  const [path, setPath] = useState<string[]>(['root', 'clients', 'acme', 'contracts']);
  const go = (k: Key) => setPath(path.slice(0, path.indexOf(String(k)) + 1));
  const current = path[path.length - 1];
  return (
    <>
      <Section title="Basic">
        <Breadcrumbs
          items={[
            { id: 'home', label: 'Home', href: '#' },
            { id: 'shop', label: 'Shop', href: '#' },
            { id: 'shoes', label: 'Running shoes' },
          ]}
        />
      </Section>
      <Section title="Two levels">
        <Breadcrumbs items={[{ id: 'settings', label: 'Settings', href: '#' }, { id: 'billing', label: 'Billing' }]} />
      </Section>
      <Section title="Long trail">
        <Breadcrumbs
          items={['Workspace', 'Engineering', 'Platform', 'Infrastructure', 'Kubernetes', 'Runbooks', 'Node pool upgrade'].map((l, i) => ({ id: i, label: l, href: '#' }))}
        />
      </Section>
      <Section title="In context" note="File browser; click a crumb to go up" layout="block">
        <div className="flex max-w-xl flex-col gap-3">
          <Breadcrumbs items={path.map((id) => ({ id, label: tree[id].label }))} onAction={go} />
          <NavBar title={tree[current].label} />
          <List
            aria-label="Files"
            onAction={(k) => tree[String(k)] && setPath([...path, String(k)])}
            items={
              tree[current].children.length
                ? tree[current].children.map((c) => ({ id: c, title: tree[c].label, leading: <Icon name="folder" />, hasChevron: true }))
                : [
                    { id: 'msa', title: 'Master Services Agreement.pdf', subtitle: '412 KB', leading: <Icon name="file" /> },
                    { id: 'sow', title: 'SOW-2026-Q4.docx', subtitle: '88 KB', leading: <Icon name="file" /> },
                  ]
            }
          />
        </div>
      </Section>
    </>
  );
}
