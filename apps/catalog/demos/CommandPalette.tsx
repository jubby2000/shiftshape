'use client';
import { useState } from 'react';
import { CommandPalette, Button, Icon, toast, type Item } from '@shapeshift/core';
import { Section } from './Section';

const commands: Item[] = [
  {
    id: 'nav',
    label: 'Navigation',
    children: [
      { id: 'home', label: 'Go to Home', icon: <Icon name="home" />, shortcut: 'G H' },
      { id: 'inbox', label: 'Go to Inbox', icon: <Icon name="mail" />, shortcut: 'G I' },
      { id: 'settings', label: 'Open Settings', icon: <Icon name="settings" />, shortcut: '⌘,' },
    ],
  },
  {
    id: 'actions',
    label: 'Actions',
    children: [
      { id: 'new-issue', label: 'Create issue', icon: <Icon name="add" />, shortcut: 'C' },
      { id: 'assign', label: 'Assign to me', icon: <Icon name="person" />, shortcut: 'I' },
      { id: 'copy-url', label: 'Copy issue URL', icon: <Icon name="copy" />, shortcut: '⌘⇧C' },
      { id: 'export', label: 'Export CSV', icon: <Icon name="download" />, description: 'All 312 issues in this view' },
      { id: 'delete', label: 'Delete issue', icon: <Icon name="trash" />, isDestructive: true },
    ],
  },
  {
    id: 'recent',
    label: 'Recent',
    children: [
      { id: 'eng-412', label: 'ENG-412 Fix login redirect loop', icon: <Icon name="file" /> },
      { id: 'des-88', label: 'DES-88 Onboarding illustrations', icon: <Icon name="file" /> },
    ],
  },
];

export default function CommandPaletteDemo() {
  const [open, setOpen] = useState(false);
  const [openFlat, setOpenFlat] = useState(false);
  return (
    <>
      <Section title="Sectioned" note="⌘K / Ctrl+K also opens this one (bindShortcut default)">
        <Button iconStart={<Icon name="search" />} onPress={() => setOpen(true)}>
          Search commands ⌘K
        </Button>
        <CommandPalette
          isOpen={open}
          onOpenChange={setOpen}
          items={commands}
          placeholder="Type a command or search…"
          onAction={(k) => toast({ title: `Ran “${k}”` })}
        />
      </Section>
      <Section title="Flat, no shortcut binding">
        <Button variant="outline" onPress={() => setOpenFlat(true)}>
          Switch project
        </Button>
        <CommandPalette
          isOpen={openFlat}
          onOpenChange={setOpenFlat}
          bindShortcut={false}
          placeholder="Find a project"
          items={['Atlas', 'Beacon', 'Comet', 'Drift', 'Ember'].map((p) => ({ id: p, label: p, icon: <Icon name="folder" /> }))}
          onAction={(k) => toast({ title: `Switched to ${k}`, tone: 'positive' })}
        />
      </Section>
      <Section title="In context" note="Issue tracker header with a search launcher">
        <div className="flex w-full max-w-2xl items-center justify-between gap-4">
          <strong>Linear-ish · Engineering</strong>
          <div className="flex gap-2">
            <Button variant="secondary" iconStart={<Icon name="search" />} onPress={() => setOpen(true)}>
              Search…
            </Button>
            <Button iconStart={<Icon name="add" />}>New issue</Button>
          </div>
        </div>
      </Section>
    </>
  );
}
