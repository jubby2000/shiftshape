'use client';
import { useState } from 'react';
import { ContextMenu, Icon, Card, toast, type Item } from '@shapeshift/core';
import { Section } from './Section';

const items: Item[] = [
  { id: 'open', label: 'Open', icon: <Icon name="file" /> },
  { id: 'rename', label: 'Rename', icon: <Icon name="edit" />, shortcut: '↩' },
  { id: 'copy', label: 'Copy', icon: <Icon name="copy" />, shortcut: '⌘C' },
  { id: 'share', label: 'Share', icon: <Icon name="share" />, children: [{ id: 'link', label: 'Copy link' }, { id: 'mail', label: 'Email' }] },
  { id: 'fav', label: 'Add to favorites', icon: <Icon name="star" /> },
  { id: 'lock', label: 'Lock', isDisabled: true },
  { id: 'trash', label: 'Move to Trash', icon: <Icon name="trash" />, shortcut: '⌘⌫', isDestructive: true, separatorBefore: true },
];

const files = ['Invoice-0193.pdf', 'Headshots', 'Roadmap 2027.key', 'tax-return-2025.pdf', 'Wedding photos', 'budget.csv'];

export default function ContextMenuDemo() {
  const [last, setLast] = useState('');
  return (
    <>
      <Section title="Region" note="Right-click or long-press the box" layout="block">
        <div className="max-w-sm">
          <ContextMenu items={items} onAction={(k) => setLast(String(k))}>
            <div className="flex h-32 items-center justify-center border border-dashed border-current opacity-70">
              Right-click here
            </div>
          </ContextMenu>
          <p className="mt-2 opacity-70">{last ? `Last action: ${last}` : 'No action yet'}</p>
        </div>
      </Section>
      <Section title="In context" note="Finder-style file grid" layout="grid">
        {files.map((f) => (
          <ContextMenu key={f} items={items} onAction={(k) => toast({ title: `${k}`, description: f })}>
            <Card title={f} subtitle={f.includes('.') ? 'Document' : 'Folder'} media={<div className="flex h-20 items-center justify-center"><Icon name={f.includes('.') ? 'file' : 'folder'} size={40} /></div>} />
          </ContextMenu>
        ))}
      </Section>
    </>
  );
}
