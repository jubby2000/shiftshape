'use client';
import { useState } from 'react';
import { NavBar, IconButton, Icon, Button, SearchField, List, Avatar } from '@shiftshape/core';
import { Section } from './Section';

const sizes = ['small', 'medium', 'large'] as const;
const back = <IconButton variant="ghost" icon={<Icon name="chevronStart" />} aria-label="Back" />;

const notes = [
  { id: 1, title: 'Grocery list', subtitle: 'Oat milk, sourdough, lemons' },
  { id: 2, title: 'Book club picks', subtitle: '“Tomorrow, and Tomorrow, and Tomorrow”' },
  { id: 3, title: 'Gift ideas', subtitle: 'Dad: Kindle Paperwhite ($149)' },
  { id: 4, title: 'Packing: Iceland', subtitle: 'Crampons, base layers, adapter' },
];

export default function NavBarDemo() {
  const [q, setQ] = useState('');
  return (
    <>
      <Section title="Sizes" layout="column">
        {sizes.map((s) => (
          <div key={s} className="w-full max-w-xl">
            <NavBar size={s} title={`Title (${s})`} />
          </div>
        ))}
      </Section>
      <Section title="Leading, subtitle, actions" layout="column">
        <div className="w-full max-w-xl">
          <NavBar
            title="Edit profile"
            leading={back}
            actions={<Button variant="ghost">Done</Button>}
          />
        </div>
        <div className="w-full max-w-xl">
          <NavBar
            title="#design-team"
            subtitle="14 members · 3 online"
            leading={back}
            actions={
              <>
                <IconButton variant="ghost" icon={<Icon name="search" />} aria-label="Search" />
                <IconButton variant="ghost" icon={<Icon name="more" />} aria-label="More" />
              </>
            }
          />
        </div>
      </Section>
      <Section title="With search" layout="block">
        <div className="max-w-xl">
          <NavBar title="Settings" size="medium" search={<SearchField aria-label="Search settings" placeholder="Search" />} />
        </div>
      </Section>
      <Section title="In context" note="Notes app: large title, search and actions" layout="block">
        <div className="flex max-w-[420px] flex-col">
          <NavBar
            size="large"
            title="Notes"
            subtitle={`${notes.length} notes`}
            leading={<IconButton variant="ghost" icon={<Icon name="chevronStart" />} aria-label="Folders" />}
            actions={
              <>
                <IconButton variant="ghost" icon={<Icon name="filter" />} aria-label="Sort" />
                <IconButton variant="ghost" icon={<Icon name="edit" />} aria-label="New note" />
                <Avatar name="Jess Alvarez" size="sm" />
              </>
            }
            search={<SearchField aria-label="Search notes" placeholder="Search" value={q} onChange={setQ} />}
          />
          <List
            aria-label="Notes"
            variant="inset"
            items={notes.filter((n) => (n.title + n.subtitle).toLowerCase().includes(q.toLowerCase())).map((n) => ({ ...n, hasChevron: true }))}
          />
        </div>
      </Section>
    </>
  );
}
