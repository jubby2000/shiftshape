'use client';
import { useState } from 'react';
import { SearchField, List } from '@shiftshape/core';
import { Section } from './Section';

const contacts = [
  { id: 1, title: 'Amara Nwosu', subtitle: 'amara@brightline.co' },
  { id: 2, title: 'Ben Carter', subtitle: 'ben.carter@gmail.com' },
  { id: 3, title: 'Chen Wei', subtitle: 'chen.wei@helix.ai' },
  { id: 4, title: 'Daniela Ruiz', subtitle: 'druiz@outlook.com' },
  { id: 5, title: 'Elliot Park', subtitle: 'elliot@parkstudio.design' },
];

export default function SearchFieldDemo() {
  const [q, setQ] = useState('');
  const [submitted, setSubmitted] = useState('');
  const shown = contacts.filter((c) => (c.title + c.subtitle).toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <Section title="Default" layout="grid">
        <SearchField aria-label="Search" placeholder="Search" />
        <SearchField label="Search docs" placeholder="Try “webhooks”" description="Press Enter to search" />
        <SearchField aria-label="Search orders" defaultValue="INV-2024-0042" />
      </Section>
      <Section title="States" layout="grid">
        <SearchField label="Disabled" isDisabled placeholder="Search unavailable offline" />
        <SearchField label="Read-only" isReadOnly defaultValue="status:open" />
      </Section>
      <Section title="Submit" layout="column">
        <SearchField aria-label="Search the web" placeholder="Type and press Enter" onSubmit={setSubmitted} />
        <span className="opacity-70">{submitted ? `Searched for “${submitted}”` : 'Nothing searched yet'}</span>
      </Section>
      <Section title="In context" note="Filtering a contact list" layout="block">
        <div className="flex max-w-md flex-col gap-3">
          <SearchField aria-label="Search contacts" placeholder="Search 5 contacts" value={q} onChange={setQ} />
          <List aria-label="Contacts" items={shown} />
          {shown.length === 0 && <span className="opacity-70">No contacts match “{q}”.</span>}
        </div>
      </Section>
    </>
  );
}
