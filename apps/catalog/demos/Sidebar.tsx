'use client';
import { useState } from 'react';
import { Sidebar, Icon, Avatar, Button, Switch, List, NavBar, SearchField, type Key } from '@shapeshift/core';
import { Section } from './Section';

const mailSections = [
  {
    items: [
      { id: 'inbox', label: 'Inbox', icon: <Icon name="mail" />, badge: 24 },
      { id: 'starred', label: 'Starred', icon: <Icon name="star" /> },
      { id: 'sent', label: 'Sent', icon: <Icon name="share" /> },
      { id: 'drafts', label: 'Drafts', icon: <Icon name="edit" />, badge: 2 },
      { id: 'trash', label: 'Trash', icon: <Icon name="trash" /> },
    ],
  },
  {
    title: 'Labels',
    items: [
      { id: 'work', label: 'Work', icon: <Icon name="folder" />, badge: 'new' },
      { id: 'family', label: 'Family', icon: <Icon name="heart" /> },
      { id: 'receipts', label: 'Receipts', icon: <Icon name="file" /> },
    ],
  },
];

const messages: Record<string, { id: string; title: string; subtitle: string }[]> = {
  inbox: [
    { id: '1', title: 'Rachel Green', subtitle: 'Thanksgiving photos 🦃' },
    { id: '2', title: 'Figma', subtitle: 'Your trial ends in 3 days' },
    { id: '3', title: 'Andre Silva', subtitle: 'Re: Contract redlines' },
  ],
  drafts: [{ id: '4', title: 'To: hiring@stripe.com', subtitle: 'Application: Senior Designer' }],
};

export default function SidebarDemo() {
  const [sel, setSel] = useState<Key>('inbox');
  const [collapsed, setCollapsed] = useState(false);
  return (
    <>
      <Section title="Sections, icons, badges" layout="block">
        <div className="max-w-[260px]">
          <Sidebar aria-label="Mail" sections={mailSections} defaultSelectedKey="inbox" />
        </div>
      </Section>
      <Section title="Header and footer" layout="block">
        <div className="max-w-[260px]">
          <Sidebar
            aria-label="Workspace"
            defaultSelectedKey="home"
            header={<strong>Acme Inc.</strong>}
            footer={
              <div className="flex items-center gap-2">
                <Avatar name="Tara Singh" size="sm" status="online" />
                <span>Tara Singh</span>
              </div>
            }
            sections={[
              {
                items: [
                  { id: 'home', label: 'Home', icon: <Icon name="home" /> },
                  { id: 'projects', label: 'Projects', icon: <Icon name="folder" /> },
                  { id: 'people', label: 'People', icon: <Icon name="person" /> },
                  { id: 'settings', label: 'Settings', icon: <Icon name="settings" /> },
                ],
              },
            ]}
          />
        </div>
      </Section>
      <Section title="Collapsed" note="Material rail / Apple icon-only" layout="column">
        <Switch isSelected={collapsed} onChange={setCollapsed}>
          Collapsed
        </Switch>
        <Sidebar aria-label="Mail (collapsible)" sections={mailSections} defaultSelectedKey="inbox" isCollapsed={collapsed} />
      </Section>
      <Section title="In context" note="Mail app" layout="block">
        <div className="flex h-[480px] max-w-4xl gap-4">
          <div className="w-[240px] shrink-0">
            <Sidebar
              aria-label="Mailboxes"
              sections={mailSections}
              selectedKey={sel}
              onSelectionChange={setSel}
              header={<Button isFullWidth iconStart={<Icon name="edit" />}>Compose</Button>}
              footer={
                <div className="flex items-center gap-2">
                  <Avatar name="Chris Morgan" size="sm" />
                  <span>chris@morgan.family</span>
                </div>
              }
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <NavBar title={String(sel)[0].toUpperCase() + String(sel).slice(1)} search={<SearchField aria-label="Search mail" placeholder="Search mail" />} />
            <List aria-label="Messages" items={messages[String(sel)] ?? []} />
          </div>
        </div>
      </Section>
    </>
  );
}
