'use client';
import { useState } from 'react';
import { Button, Icon, TextField } from '@shiftshape/core';
import { Section } from './Section';

const variants = ['primary', 'secondary', 'outline', 'ghost', 'elevated'] as const;
const sizes = ['sm', 'md', 'lg'] as const;

export default function ButtonDemo() {
  const [saving, setSaving] = useState(false);
  const save = () => {
    setSaving(true);
    setTimeout(() => setSaving(false), 1500);
  };
  return (
    <>
      <Section title="Variants" note="primary / secondary / outline / ghost / elevated">
        {variants.map((v) => (
          <Button key={v} variant={v}>
            {v[0].toUpperCase() + v.slice(1)}
          </Button>
        ))}
      </Section>
      <Section title="Critical tone">
        {variants.map((v) => (
          <Button key={v} variant={v} tone="critical">
            Delete
          </Button>
        ))}
      </Section>
      <Section title="Sizes">
        {sizes.map((s) => (
          <Button key={s} size={s}>
            Size {s}
          </Button>
        ))}
      </Section>
      <Section title="With icons">
        <Button iconStart={<Icon name="add" />}>New invoice</Button>
        <Button variant="secondary" iconStart={<Icon name="download" />}>Export CSV</Button>
        <Button variant="outline" iconEnd={<Icon name="chevronEnd" />}>Continue</Button>
        <Button variant="ghost" iconStart={<Icon name="share" />}>Share</Button>
      </Section>
      <Section title="Disabled">
        {variants.map((v) => (
          <Button key={v} variant={v} isDisabled>
            {v[0].toUpperCase() + v.slice(1)}
          </Button>
        ))}
      </Section>
      <Section title="Pending" note="Width stays stable while pending.">
        {variants.map((v) => (
          <Button key={v} variant={v} isPending>
            Saving
          </Button>
        ))}
        <Button onPress={save} isPending={saving}>
          {saving ? 'Saving…' : 'Press to save'}
        </Button>
      </Section>
      <Section title="As a link" note="href renders an <a> that looks like the button. Wrap the app in RouterProvider for client-side routing.">
        <Button href="#pricing">See pricing</Button>
        <Button variant="outline" href="https://react-spectrum.adobe.com/react-aria/" target="_blank" rel="noopener" iconEnd={<Icon name="share" />}>
          React Aria docs
        </Button>
      </Section>
      <Section title="Full width" layout="block">
        <div className="flex max-w-sm flex-col gap-3">
          <Button isFullWidth>Sign in</Button>
          <Button isFullWidth variant="outline" iconStart={<Icon name="mail" />}>
            Continue with email
          </Button>
        </div>
      </Section>
      <Section title="In context" note="Profile form footer" layout="block">
        <div className="flex max-w-md flex-col gap-4">
          <TextField label="Display name" defaultValue="Priya Raman" />
          <TextField label="Email" type="email" defaultValue="priya.raman@northwind.io" />
          <div className="flex flex-wrap justify-between gap-3">
            <Button variant="ghost" tone="critical">Delete account</Button>
            <div className="flex flex-wrap gap-3">
              <Button variant="outline">Cancel</Button>
              <Button onPress={save} isPending={saving}>Save changes</Button>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
