'use client';
import { useState } from 'react';
import { TagField, TextField, Button, Card } from '@shiftshape/core';
import { Section } from './Section';

const people = [
  { id: 'ana@studio.io', label: 'ana@studio.io' },
  { id: 'kofi@studio.io', label: 'kofi@studio.io' },
  { id: 'lucia@studio.io', label: 'lucia@studio.io' },
  { id: 'raj@studio.io', label: 'raj@studio.io' },
];

const labels = ['bug', 'design', 'frontend', 'backend', 'urgent', 'docs'].map((l) => ({ id: l, label: l }));

export default function TagFieldDemo() {
  const [to, setTo] = useState<string[]>(['ana@studio.io']);
  const [skills, setSkills] = useState<string[]>([]);
  return (
    <>
      <Section title="Basic" layout="grid">
        <TagField label="Keywords" placeholder="Add a keyword" defaultValue={['react', 'typescript']} />
        <TagField label="Labels" suggestions={labels} placeholder="Type to search labels" description="Press Enter to add" />
      </Section>
      <Section title="States" layout="grid">
        <TagField label="Skills" isRequired value={skills} onChange={setSkills} isInvalid={skills.length === 0} errorMessage="Add at least one skill." />
        <TagField label="Disabled" isDisabled defaultValue={['archived', 'q2']} />
        <TagField label="Read-only" isReadOnly defaultValue={['finance', 'legal']} />
      </Section>
      <Section title="In context" note="Invite teammates" layout="block">
        <div className="max-w-lg">
          <Card title="Invite to “Spring Campaign”" actions={<Button isDisabled={to.length === 0}>Send {to.length} invite{to.length === 1 ? '' : 's'}</Button>}>
            <div className="flex flex-col gap-4">
              <TagField label="To" suggestions={people} value={to} onChange={setTo} placeholder="Name or email" />
              <TextField label="Message" isMultiline rows={3} defaultValue="Join us to review the spring launch assets." />
            </div>
          </Card>
        </div>
      </Section>
    </>
  );
}
