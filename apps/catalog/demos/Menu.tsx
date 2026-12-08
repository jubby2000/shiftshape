'use client';
import { useState } from 'react';
import { Menu, Button, IconButton, Icon, Card, toast, type Item, type Key, type Selection } from '@shapeshift/core';
import { Section } from './Section';

const fileItems: Item[] = [
  { id: 'new', label: 'New file', icon: <Icon name="file" />, shortcut: '⌘N' },
  { id: 'open', label: 'Open…', icon: <Icon name="folder" />, shortcut: '⌘O' },
  { id: 'dup', label: 'Duplicate', icon: <Icon name="copy" />, shortcut: '⌘D' },
  {
    id: 'share',
    label: 'Share',
    icon: <Icon name="share" />,
    children: [
      { id: 'link', label: 'Copy link' },
      { id: 'email', label: 'Email…' },
      { id: 'slack', label: 'Send to Slack' },
    ],
  },
  { id: 'export', label: 'Export as PDF', icon: <Icon name="download" />, description: 'Includes comments' },
  { id: 'archive', label: 'Archive', isDisabled: true },
  { id: 'delete', label: 'Delete', icon: <Icon name="trash" />, shortcut: '⌫', isDestructive: true, separatorBefore: true },
];

const placements = ['bottom start', 'bottom end', 'top start', 'top end'] as const;

export default function MenuDemo() {
  const [sort, setSort] = useState<Selection>(new Set(['modified']));
  const [cols, setCols] = useState<Selection>(new Set(['name', 'size']));
  const act = (k: Key) => toast({ title: `Action: ${k}` });
  return (
    <>
      <Section title="Actions" note="Icons, shortcuts, description, submenu, disabled, destructive">
        <Menu trigger={<Button variant="outline" iconEnd={<Icon name="chevronDown" />}>File</Button>} items={fileItems} onAction={act} />
        <Menu trigger={<IconButton variant="ghost" icon={<Icon name="more" />} aria-label="More" />} items={fileItems} onAction={act} />
      </Section>
      <Section title="Placements">
        {placements.map((p) => (
          <Menu
            key={p}
            placement={p}
            trigger={<Button variant="secondary">{p}</Button>}
            items={[{ id: 'a', label: 'Rename' }, { id: 'b', label: 'Move' }, { id: 'c', label: 'Delete', isDestructive: true }]}
          />
        ))}
      </Section>
      <Section title="Single selection">
        <Menu
          trigger={<Button variant="outline" iconStart={<Icon name="filter" />}>Sort</Button>}
          selectionMode="single"
          selectedKeys={sort}
          onSelectionChange={setSort}
          items={[
            { id: 'name', label: 'Name' },
            { id: 'modified', label: 'Date modified' },
            { id: 'size', label: 'Size' },
            { id: 'kind', label: 'Kind' },
          ]}
        />
      </Section>
      <Section title="Multiple selection">
        <Menu
          trigger={<Button variant="outline">Columns</Button>}
          selectionMode="multiple"
          selectedKeys={cols}
          onSelectionChange={setCols}
          items={[
            { id: 'name', label: 'Name' },
            { id: 'size', label: 'Size' },
            { id: 'owner', label: 'Owner' },
            { id: 'modified', label: 'Last modified' },
          ]}
        />
      </Section>
      <Section title="In context" note="File card overflow menu" layout="grid">
        {['Brand guidelines.pdf', 'Payroll Dec 2026.xlsx', 'Launch video.mp4'].map((f) => (
          <Card
            key={f}
            title={f}
            subtitle="Edited by Marco Silva · 2h ago"
            actions={<Menu placement="bottom end" trigger={<IconButton variant="ghost" icon={<Icon name="more" />} aria-label={`Options for ${f}`} />} items={fileItems} onAction={(k) => toast({ title: `${k}: ${f}` })} />}
          />
        ))}
      </Section>
    </>
  );
}
