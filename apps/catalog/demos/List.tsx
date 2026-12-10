'use client';
import { useState } from 'react';
import { List, Avatar, Icon, Badge, Switch, toast, type Selection } from '@shiftshape/core';
import { Section } from './Section';

const people = [
  { id: 'a', title: 'Aisha Mohammed', subtitle: 'Product Manager', leading: <Avatar name="Aisha Mohammed" size="sm" status="online" /> },
  { id: 'b', title: 'Bruno Costa', subtitle: 'iOS Engineer', leading: <Avatar name="Bruno Costa" size="sm" status="away" /> },
  { id: 'c', title: 'Claire Dubois', subtitle: 'Designer', leading: <Avatar name="Claire Dubois" size="sm" status="busy" /> },
  { id: 'd', title: 'Dmitri Volkov', subtitle: 'Left the company', leading: <Avatar name="Dmitri Volkov" size="sm" status="offline" />, isDisabled: true },
];

export default function ListDemo() {
  const [single, setSingle] = useState<Selection>(new Set(['b']));
  const [multi, setMulti] = useState<Selection>(new Set(['a', 'c']));
  return (
    <>
      <Section title="Plain vs inset" layout="grid">
        <List aria-label="Plain" variant="plain" items={people.slice(0, 3)} />
        <List aria-label="Inset" variant="inset" items={people.slice(0, 3)} />
      </Section>
      <Section title="Row links" note="href makes a row a link (RouterProvider routes it on the client)" layout="block">
        <div className="max-w-md">
          <List
            aria-label="Problems"
            items={[
              { id: 'two-sum', title: 'Two Sum', subtitle: 'Arrays', href: '#two-sum', hasChevron: true, trailing: <><Badge tone="positive" variant="subtle">Easy</Badge></> },
              { id: 'lru', title: 'LRU Cache', subtitle: 'Design', href: '#lru', hasChevron: true, trailing: <><Badge tone="warning" variant="subtle">Medium</Badge></> },
            ]}
          />
        </div>
      </Section>
      <Section title="Header, footer, chevrons, trailing" layout="block">
        <div className="max-w-md">
          <List
            aria-label="General"
            variant="inset"
            header="General"
            footer="Software updates install overnight when connected to Wi-Fi."
            onAction={(k) => toast({ title: `Open ${k}` })}
            items={[
              { id: 'about', title: 'About', leading: <Icon name="info" />, hasChevron: true },
              { id: 'update', title: 'Software Update', leading: <Icon name="download" />, trailing: <Badge tone="critical">1</Badge>, hasChevron: true },
              { id: 'storage', title: 'Storage', subtitle: '182 GB of 256 GB used', leading: <Icon name="folder" />, hasChevron: true },
              { id: 'dark', title: 'Dark appearance', leading: <Icon name="settings" />, trailing: <Switch /> },
            ]}
          />
        </div>
      </Section>
      <Section title="Selection" note="single / multiple; one disabled row" layout="grid">
        <List aria-label="Assignee" selectionMode="single" selectedKeys={single} onSelectionChange={setSingle} items={people} />
        <List aria-label="Reviewers" selectionMode="multiple" selectedKeys={multi} onSelectionChange={setMulti} items={people} />
      </Section>
      <Section title="In context" note="Recent conversations" layout="block">
        <div className="max-w-md">
          <List
            aria-label="Messages"
            header="Messages"
            onAction={(k) => toast({ title: `Open chat ${k}` })}
            items={[
              { id: 1, title: 'Sarah Johnson', subtitle: 'See you at 7! 🍝', leading: <Avatar name="Sarah Johnson" status="online" />, trailing: <Badge tone="accent">2</Badge> },
              { id: 2, title: 'Family', subtitle: 'Dad: Photos from the lake', leading: <Avatar name="Family" />, trailing: <span className="opacity-60">9:41</span> },
              { id: 3, title: 'Mateo Fernández', subtitle: 'Sent the invoice', leading: <Avatar name="Mateo Fernández" />, trailing: <span className="opacity-60">Yesterday</span> },
            ]}
          />
        </div>
      </Section>
    </>
  );
}
