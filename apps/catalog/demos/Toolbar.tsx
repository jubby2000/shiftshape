'use client';
import { useState } from 'react';
import { Toolbar, IconButton, ToggleButton, Button, Separator, Icon, Menu, Tooltip } from '@shapeshift/core';
import { Section } from './Section';

export default function ToolbarDemo() {
  const [fmt, setFmt] = useState({ b: false, i: true, u: false });
  return (
    <>
      <Section title="Icon buttons">
        <Toolbar aria-label="File actions">
          <IconButton variant="ghost" icon={<Icon name="copy" />} aria-label="Copy" />
          <IconButton variant="ghost" icon={<Icon name="download" />} aria-label="Download" />
          <IconButton variant="ghost" icon={<Icon name="share" />} aria-label="Share" />
          <Separator orientation="vertical" />
          <IconButton variant="ghost" icon={<Icon name="trash" />} aria-label="Delete" />
        </Toolbar>
      </Section>
      <Section title="Toggles and buttons">
        <Toolbar aria-label="Formatting">
          <IconButton variant="ghost" icon={<Icon name="bold" />} aria-label="Bold" isSelected={fmt.b} onChange={(v) => setFmt({ ...fmt, b: v })} />
          <IconButton variant="ghost" icon={<Icon name="italic" />} aria-label="Italic" isSelected={fmt.i} onChange={(v) => setFmt({ ...fmt, i: v })} />
          <IconButton variant="ghost" icon={<Icon name="underline" />} aria-label="Underline" isSelected={fmt.u} onChange={(v) => setFmt({ ...fmt, u: v })} />
          <Separator orientation="vertical" />
          <ToggleButton icon={<Icon name="edit" />}>Suggest</ToggleButton>
          <Button variant="ghost" iconStart={<Icon name="add" />}>Insert</Button>
        </Toolbar>
      </Section>
      <Section title="Vertical">
        <Toolbar aria-label="Drawing tools" orientation="vertical">
          <IconButton variant="ghost" icon={<Icon name="edit" />} aria-label="Pen" isSelected />
          <IconButton variant="ghost" icon={<Icon name="search" />} aria-label="Zoom" />
          <Separator />
          <IconButton variant="ghost" icon={<Icon name="trash" />} aria-label="Erase" />
        </Toolbar>
      </Section>
      <Section title="Disabled items">
        <Toolbar aria-label="Clipboard">
          <IconButton variant="ghost" icon={<Icon name="copy" />} aria-label="Copy" isDisabled />
          <Button variant="ghost" isDisabled>Paste</Button>
          <ToggleButton isDisabled>Wrap</ToggleButton>
        </Toolbar>
      </Section>
      <Section title="In context" note="Document editor top bar" layout="block">
        <div className="flex max-w-3xl flex-wrap items-center justify-between gap-4">
          <strong>Offsite agenda.docx</strong>
          <Toolbar aria-label="Editor">
            <Menu
              trigger={<Button variant="ghost" iconEnd={<Icon name="chevronDown" />}>Body text</Button>}
              items={[{ id: 'h1', label: 'Heading 1' }, { id: 'h2', label: 'Heading 2' }, { id: 'body', label: 'Body text' }]}
            />
            <Separator orientation="vertical" />
            <Tooltip content="Bold (⌘B)">
              <IconButton variant="ghost" icon={<Icon name="bold" />} aria-label="Bold" isSelected={fmt.b} onChange={(v) => setFmt({ ...fmt, b: v })} />
            </Tooltip>
            <Tooltip content="Italic (⌘I)">
              <IconButton variant="ghost" icon={<Icon name="italic" />} aria-label="Italic" isSelected={fmt.i} onChange={(v) => setFmt({ ...fmt, i: v })} />
            </Tooltip>
            <Separator orientation="vertical" />
            <Button iconStart={<Icon name="share" />}>Share</Button>
          </Toolbar>
        </div>
      </Section>
    </>
  );
}
