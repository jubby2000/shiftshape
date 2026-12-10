'use client';
import { useState } from 'react';
import { Tabs, Icon, TextField, Switch, Button, List, Card, type Key } from '@shiftshape/core';
import { Section } from './Section';

const simple = [
  { id: 'overview', label: 'Overview', content: <p>Revenue is up 12% over November.</p> },
  { id: 'activity', label: 'Activity', content: <p>Liam Murphy closed 4 deals this week.</p> },
  { id: 'reports', label: 'Reports', content: <p>3 scheduled reports.</p> },
];

export default function TabsDemo() {
  const [tab, setTab] = useState<Key>('general');
  return (
    <>
      <Section title="Primary" layout="block">
        <div className="max-w-xl">
          <Tabs aria-label="Dashboard" variant="primary" tabs={simple} />
        </div>
      </Section>
      <Section title="Secondary" layout="block">
        <div className="max-w-xl">
          <Tabs aria-label="Dashboard (secondary)" variant="secondary" tabs={simple} />
        </div>
      </Section>
      <Section title="Icons, badges, disabled" layout="block">
        <div className="max-w-xl">
          <Tabs
            aria-label="Mail folders"
            defaultSelectedKey="inbox"
            tabs={[
              { id: 'inbox', label: 'Inbox', icon: <Icon name="mail" />, badge: 12, content: <p>12 unread messages.</p> },
              { id: 'starred', label: 'Starred', icon: <Icon name="star" />, badge: true, content: <p>New starred item.</p> },
              { id: 'files', label: 'Files', icon: <Icon name="folder" />, content: <p>Attachments from all threads.</p> },
              { id: 'spam', label: 'Spam', icon: <Icon name="warning" />, isDisabled: true, content: <p>Spam</p> },
            ]}
          />
        </div>
      </Section>
      <Section title="In context" note="Project settings page" layout="block">
        <div className="max-w-2xl">
          <Card title="Project settings" subtitle={`Section: ${tab}`}>
            <Tabs
              aria-label="Settings"
              selectedKey={tab}
              onSelectionChange={setTab}
              tabs={[
                {
                  id: 'general',
                  label: 'General',
                  content: (
                    <div className="flex flex-col gap-4 pt-4">
                      <TextField label="Project name" defaultValue="Website relaunch" />
                      <TextField label="Description" isMultiline rows={3} defaultValue="Rebuild marketing site on the new design system." />
                      <div><Button>Save</Button></div>
                    </div>
                  ),
                },
                {
                  id: 'members',
                  label: 'Members',
                  badge: 5,
                  content: (
                    <div className="pt-4">
                      <List aria-label="Members" items={['Ava Thompson', 'Noah Kim', 'Zara Ahmed', 'Luis Romero', 'Ivy Chen'].map((n) => ({ id: n, title: n, hasChevron: true }))} />
                    </div>
                  ),
                },
                {
                  id: 'notifications',
                  label: 'Notifications',
                  content: (
                    <div className="flex flex-col gap-3 pt-4">
                      <Switch defaultSelected>Email on new comments</Switch>
                      <Switch>Daily digest</Switch>
                    </div>
                  ),
                },
              ]}
            />
          </Card>
        </div>
      </Section>
    </>
  );
}
