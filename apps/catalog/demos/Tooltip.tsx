'use client';
import { Tooltip, Button, IconButton, Icon, Toolbar, toast } from '@shapeshift/core';
import { Section } from './Section';

const placements = ['top', 'bottom', 'start', 'end'] as const;

export default function TooltipDemo() {
  return (
    <>
      <Section title="Plain">
        {placements.map((p) => (
          <Tooltip key={p} placement={p} content={`Tooltip on ${p}`}>
            <Button variant="outline">{p}</Button>
          </Tooltip>
        ))}
      </Section>
      <Section title="On icon buttons">
        <Tooltip content="Copy link">
          <IconButton variant="ghost" icon={<Icon name="copy" />} aria-label="Copy link" />
        </Tooltip>
        <Tooltip content="Download (⌘S)">
          <IconButton variant="ghost" icon={<Icon name="download" />} aria-label="Download" />
        </Tooltip>
        <Tooltip content="Move to trash">
          <IconButton variant="ghost" icon={<Icon name="trash" />} aria-label="Move to trash" />
        </Tooltip>
      </Section>
      <Section title="Rich" note="title + body + action">
        <Tooltip
          title="Smart compose"
          content="Get writing suggestions as you type, based on your past emails."
          action={{ label: 'Learn more', onPress: () => toast({ title: 'Opening help center' }) }}
        >
          <Button variant="secondary" iconStart={<Icon name="info" />}>
            What’s this?
          </Button>
        </Tooltip>
        <Tooltip title="Storage almost full" content="You’ve used 47.2 GB of 50 GB." placement="end">
          <IconButton icon={<Icon name="warning" />} aria-label="Storage warning" />
        </Tooltip>
      </Section>
      <Section title="In context" note="Editor toolbar with labelled icon buttons">
        <Toolbar aria-label="Text formatting">
          <Tooltip content="Bold (⌘B)">
            <IconButton variant="ghost" icon={<Icon name="bold" />} aria-label="Bold" />
          </Tooltip>
          <Tooltip content="Italic (⌘I)">
            <IconButton variant="ghost" icon={<Icon name="italic" />} aria-label="Italic" />
          </Tooltip>
          <Tooltip content="Underline (⌘U)">
            <IconButton variant="ghost" icon={<Icon name="underline" />} aria-label="Underline" />
          </Tooltip>
          <Tooltip content="Share with collaborators">
            <IconButton variant="ghost" icon={<Icon name="share" />} aria-label="Share" />
          </Tooltip>
        </Toolbar>
      </Section>
    </>
  );
}
