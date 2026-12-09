'use client';
import { useState } from 'react';
import { Avatar, Button, Icon, IconButton, Masthead, Menu, Row, SearchField } from '@shapeshift/core';
import { Section } from './Section';

const nav = [
  { id: 'overview', label: 'Overview' },
  { id: 'projects', label: 'Projects' },
  { id: 'reports', label: 'Reports' },
  { id: 'settings', label: 'Settings' },
];

export default function MastheadDemo() {
  const [current, setCurrent] = useState<string | number>('projects');
  return (
    <>
      <Section title="Full" note="Logo, title, nav, search and actions" layout="block">
        <Masthead
          title="Orbit"
          logo={<Avatar name="Orbit" size="sm" shape="square" />}
          nav={nav}
          currentNavKey={current}
          onNavigate={setCurrent}
          search={<SearchField aria-label="Search" placeholder="Search Orbit" />}
          actions={
            <Row>
              <IconButton aria-label="Notifications" icon={<Icon name="bell" />} />
              <Menu
                trigger={<IconButton aria-label="Account" icon={<Icon name="person" />} />}
                placement="bottom end"
                items={[{ id: 'profile', label: 'Profile' }, { id: 'signout', label: 'Sign out', separatorBefore: true }]}
              />
            </Row>
          }
        />
      </Section>
      <Section title="Title and actions" layout="block">
        <Masthead title="Acme Docs" actions={<Button variant="ghost">Sign in</Button>} />
      </Section>
      <Section title="Menu button always" note="menuButton='always' (outside an AppShell it does nothing)" layout="block">
        <Masthead title="Mobile app" menuButton="always" actions={<IconButton aria-label="Search" icon={<Icon name="search" />} />} />
      </Section>
    </>
  );
}
