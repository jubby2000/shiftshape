'use client';
import { useState } from 'react';
import {
  AppShell,
  Avatar,
  Badge,
  Button,
  Column,
  Footer,
  Grid,
  Heading,
  Icon,
  IconButton,
  Masthead,
  Row,
  SearchField,
  SegmentedControl,
  Sidebar,
  Card,
  Text,
  Tooltip,
  TabBar,
  useAppShell,
} from '@shiftshape/core';
import { Section } from './Section';

const nav = [
  { id: 'home', label: 'Overview' },
  { id: 'projects', label: 'Projects' },
  { id: 'reports', label: 'Reports' },
];

const sections = [
  {
    items: [
      { id: 'inbox', label: 'Inbox', icon: <Icon name="mail" />, badge: 12 },
      { id: 'projects', label: 'Projects', icon: <Icon name="folder" /> },
      { id: 'calendar', label: 'Calendar', icon: <Icon name="calendar" /> },
    ],
  },
  {
    title: 'Teams',
    items: [
      { id: 'design', label: 'Design', icon: <Icon name="star" /> },
      { id: 'platform', label: 'Platform', icon: <Icon name="settings" /> },
    ],
  },
];

/** Bottom nav on narrow shells: the main destinations, pinned under the content. */
const tabs = [
  { id: 'inbox', label: 'Inbox', icon: <Icon name="mail" /> },
  { id: 'projects', label: 'Projects', icon: <Icon name="folder" /> },
  { id: 'calendar', label: 'Calendar', icon: <Icon name="calendar" /> },
  { id: 'design', label: 'Design', icon: <Icon name="star" /> },
];

/** A button anywhere in the shell can drive it through useAppShell(). */
function DetailsToggle() {
  const shell = useAppShell();
  if (!shell?.hasAside) return null;
  return (
    <Tooltip content={shell.asideOpen ? 'Hide details' : 'Show details'}>
      <IconButton aria-label="Toggle details" icon={<Icon name="info" />} isSelected={shell.asideOpen} onChange={() => shell.toggleAside()} />
    </Tooltip>
  );
}

function DemoShell({ width }: { width: number }) {
  const [current, setCurrent] = useState<string | number>('projects');
  const [section, setSection] = useState<string | number>('inbox');
  return (
    <div style={{ width, height: 560, maxWidth: '100%' }} className="overflow-hidden rounded-xl border border-neutral-300/60 shadow-sm">
      <AppShell
        fill="parent"
        header={
          <Masthead
            title="Orbit"
            logo={<Avatar name="Orbit" size="sm" shape="square" />}
            nav={nav}
            currentNavKey={current}
            onNavigate={setCurrent}
            search={<SearchField aria-label="Search" placeholder="Search Orbit" />}
            actions={
              <Row>
                <DetailsToggle />
                <IconButton aria-label="Notifications" icon={<Icon name="bell" />} />
                <Avatar name="Jacob Smith" size="sm" status="online" />
              </Row>
            }
          />
        }
        sidebar={<Sidebar aria-label="Workspace" sections={sections} selectedKey={section} onSelectionChange={setSection} />}
        bottomNav={
          <TabBar
            aria-label="Main"
            items={tabs}
            selectedKey={section}
            onSelectionChange={setSection}
          />
        }
        aside={
          <Column padding="md">
            <Heading level={3}>Comet Billing</Heading>
            <Text tone="muted">Owner: Ines Duarte · Due Dec 18</Text>
            <Row>
              <Badge tone="positive">On track</Badge>
              <Badge>Web</Badge>
            </Row>
          </Column>
        }
        footer={<Footer legal="© 2026 Orbit, Inc." links={[{ label: 'Status' }, { label: 'Privacy' }, { label: 'Terms' }]} />}
      >
        <Column padding="lg">
          <Column>
            <Heading level={1}>Projects</Heading>
            <Text tone="muted">8 active · 3 due this month</Text>
          </Column>
          <Grid minColumnWidth="sm" stretch>
            {['Comet Billing', 'Falcon API v2', 'Atlas iOS 3.0', 'Juniper Site'].map((p) => (
              <Card key={p} title={p} subtitle="Updated 2h ago" />
            ))}
          </Grid>
        </Column>
      </AppShell>
    </div>
  );
}

export default function AppShellDemo() {
  const [w, setW] = useState<string | number>('wide');
  return (
    <>
      <Section title="Responsive" note="Below 900px the sidebar and details panel become drawers, Masthead shows a menu button, and the bottom nav appears, pinned under the content." layout="block">
        <Column>
          <SegmentedControl
            aria-label="Frame width"
            items={[{ id: 'wide', label: 'Wide (1000px)' }, { id: 'narrow', label: 'Narrow (420px)' }]}
            selectedKey={w}
            onSelectionChange={setW}
          />
          <DemoShell width={w === 'wide' ? 1000 : 420} />
        </Column>
      </Section>

      <Section title="Minimal" note="Header and content only." layout="block">
        <div style={{ height: 240 }} className="overflow-hidden rounded-xl border border-neutral-300/60">
          <AppShell fill="parent" header={<Masthead title="Docs" actions={<Button variant="ghost">Sign in</Button>} />}>
            <Column padding="lg">
              <Heading level={2}>Welcome</Heading>
              <Text>Content scrolls under a fixed header.</Text>
            </Column>
          </AppShell>
        </div>
      </Section>
    </>
  );
}
