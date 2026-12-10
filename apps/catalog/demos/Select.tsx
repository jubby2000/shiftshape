'use client';
import { useState } from 'react';
import { Select, Icon, Card, Button, TextField, type Key, type Item } from '@shiftshape/core';
import { Section } from './Section';

const countries: Item[] = [
  { id: 'us', label: 'United States' },
  { id: 'ca', label: 'Canada' },
  { id: 'mx', label: 'Mexico' },
  { id: 'gb', label: 'United Kingdom' },
  { id: 'de', label: 'Germany' },
  { id: 'jp', label: 'Japan' },
];

const roles: Item[] = [
  { id: 'viewer', label: 'Viewer', description: 'Can view and comment', icon: <Icon name="person" /> },
  { id: 'editor', label: 'Editor', description: 'Can edit files', icon: <Icon name="edit" /> },
  { id: 'admin', label: 'Admin', description: 'Full access, billing', icon: <Icon name="settings" /> },
  { id: 'owner', label: 'Owner', description: 'Only one per workspace', icon: <Icon name="star" />, isDisabled: true },
];

const timezones: Item[] = [
  { id: 'americas', label: 'Americas', children: [
    { id: 'pst', label: 'Pacific (Los Angeles)' },
    { id: 'mst', label: 'Mountain (Denver)' },
    { id: 'est', label: 'Eastern (New York)' },
  ] },
  { id: 'europe', label: 'Europe', children: [
    { id: 'gmt', label: 'London' },
    { id: 'cet', label: 'Berlin' },
  ] },
  { id: 'asia', label: 'Asia', children: [
    { id: 'jst', label: 'Tokyo' },
    { id: 'sgt', label: 'Singapore' },
  ] },
];

export default function SelectDemo() {
  const [country, setCountry] = useState<Key | null>(null);
  const [role, setRole] = useState<Key | null>('editor');
  return (
    <>
      <Section title="Basic" layout="grid">
        <Select label="Country" items={countries} placeholder="Select a country" />
        <Select label="Country" items={countries} defaultSelectedKey="ca" description="Used for tax calculation" />
        <Select aria-label="Sort by" items={[{ id: 'new', label: 'Newest' }, { id: 'old', label: 'Oldest' }, { id: 'az', label: 'Name A–Z' }]} defaultSelectedKey="new" />
      </Section>
      <Section title="Clearable" note="isClearable adds a first option that sets the value back to none" layout="grid">
        <Select
          label="Language"
          placeholder="Any language"
          isClearable
          defaultSelectedKey="ts"
          items={[
            { id: 'ts', label: 'TypeScript' },
            { id: 'py', label: 'Python' },
            { id: 'go', label: 'Go' },
          ]}
        />
      </Section>
      <Section title="Icons, descriptions, disabled item" layout="grid">
        <Select label="Role" items={roles} selectedKey={role} onSelectionChange={setRole} />
      </Section>
      <Section title="Grouped" layout="grid">
        <Select label="Time zone" items={timezones} defaultSelectedKey="mst" />
      </Section>
      <Section title="States" layout="grid">
        <Select label="Country" isRequired items={countries} selectedKey={country} onSelectionChange={setCountry} isInvalid={!country} errorMessage="Select your country." placeholder="Required" />
        <Select label="Disabled" isDisabled items={countries} defaultSelectedKey="us" />
      </Section>
      <Section title="In context" note="Invite member form" layout="block">
        <div className="max-w-md">
          <Card title="Invite a member" actions={<Button>Send invite</Button>}>
            <div className="flex flex-col gap-4">
              <TextField label="Email" type="email" defaultValue="rosa.martinez@globex.com" />
              <Select label="Role" items={roles} selectedKey={role} onSelectionChange={setRole} />
              <Select label="Time zone" items={timezones} defaultSelectedKey="est" />
            </div>
          </Card>
        </div>
      </Section>
    </>
  );
}
