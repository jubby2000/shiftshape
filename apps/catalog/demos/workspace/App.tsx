'use client';
/**
 * Orbit workspace: one app shell (Sidebar on wide containers, TabBar on narrow),
 * a NavBar with Breadcrumbs, a command palette, notifications and the screens.
 */
import { useCallback, useEffect, useState } from 'react';
import {
  Alert, AppShell, Avatar, Badge, Box, Breadcrumbs, Button, Column, CommandPalette, Dialog, EmptyState, Icon, IconButton, List, NavBar, Popover,
  ProgressCircle, Row, SearchField, Separator, Sidebar, TabBar, Text, Tooltip, toast, type Item,
} from '@shiftshape/core';
import { listNotifications, searchEverything, setSim, useSim, type SimMode } from './api';
import { seedProjects } from './data';
import { useQuery } from './hooks';
import type { Screen, ScreenProps } from './shared';
import Dashboard from './screens/Dashboard';
import Projects from './screens/Projects';
import ProjectDetail from './screens/ProjectDetail';
import CalendarScreen from './screens/CalendarScreen';
import SettingsScreen from './screens/Settings';

const NARROW = 720;

const screens: { id: Screen; label: string; icon: 'home' | 'folder' | 'calendar' | 'settings' }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'home' },
  { id: 'projects', label: 'Projects', icon: 'folder' },
  { id: 'calendar', label: 'Calendar', icon: 'calendar' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

const simLabel: Record<SimMode, string> = { normal: 'Normal', slow: 'Slow (3s)', flaky: 'Flaky (30% errors)', offline: 'Offline' };

export default function App() {
  const [width, setWidth] = useState(1100);
  const [node, setNode] = useState<HTMLElement | null>(null);
  const [screen, setScreen] = useState<Screen>('dashboard');
  const [projectId, setProjectId] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [intent, setIntent] = useState<string | null>(null);
  const sim = useSim();

  useEffect(() => {
    if (!node) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(node);
    setWidth(node.getBoundingClientRect().width);
    return () => ro.disconnect();
  }, [node]);
  const narrow = width < NARROW;

  const go = useCallback((s: Screen) => {
    setScreen(s);
    setProjectId(null);
  }, []);
  const openProject = useCallback((id: string) => {
    setScreen('projects');
    setProjectId(id);
  }, []);
  const clearIntent = useCallback(() => setIntent(null), []);

  const projectName = projectId ? (seedProjects.find((p) => p.id === projectId)?.name ?? 'Project details') : '';
  const title = projectId ? projectName : screens.find((s) => s.id === screen)!.label;

  const paletteItems: Item[] = [
    { id: 'g-nav', label: 'Go to', children: screens.map((s) => ({ id: `nav:${s.id}`, label: s.label, icon: <Icon name={s.icon} /> })) },
    { id: 'g-proj', label: 'Projects', children: seedProjects.filter((p) => p.status === 'Active').map((p) => ({ id: `project:${p.id}`, label: p.name, description: p.code, icon: <Icon name="folder" /> })) },
    {
      id: 'g-act',
      label: 'Actions',
      children: [
        { id: 'act:search', label: 'Search everything…', icon: <Icon name="search" />, shortcut: '/' },
        { id: 'act:schedule', label: 'Schedule a meeting', icon: <Icon name="calendar" /> },
        { id: 'act:2fa', label: 'Set up two-factor authentication', icon: <Icon name="success" /> },
      ],
    },
    {
      id: 'g-sim',
      label: 'Simulate network',
      children: (Object.keys(simLabel) as SimMode[]).map((m) => ({ id: `sim:${m}`, label: simLabel[m], icon: <Icon name={m === 'normal' ? 'success' : m === 'offline' ? 'error' : 'warning'} /> })),
    },
  ];

  const onAction = (k: string | number) => {
    const [kind, arg] = String(k).split(':');
    if (kind === 'nav') go(arg as Screen);
    else if (kind === 'project') openProject(arg);
    else if (kind === 'sim') {
      setSim(arg as SimMode);
      toast({ title: `Simulating: ${simLabel[arg as SimMode]}`, tone: arg === 'normal' ? 'positive' : 'warning' });
    } else if (arg === 'search') setSearchOpen(true);
    else if (arg === 'schedule') {
      go('calendar');
      setIntent('schedule');
    } else if (arg === '2fa') {
      go('settings');
      setIntent('setup2fa');
    }
  };

  const crumbs = [
    { id: 'home', label: 'Orbit' },
    ...(screen === 'dashboard' ? [] : [{ id: screen, label: screens.find((s) => s.id === screen)!.label }]),
    ...(projectId ? [{ id: 'project', label: projectName }] : []),
  ];

  const props: ScreenProps = { narrow, openProject, go, intent, clearIntent };
  const body = projectId ? (
    <ProjectDetail key={projectId} projectId={projectId} narrow={narrow} />
  ) : screen === 'dashboard' ? (
    <Dashboard {...props} />
  ) : screen === 'projects' ? (
    <Projects {...props} />
  ) : screen === 'calendar' ? (
    <CalendarScreen {...props} />
  ) : (
    <SettingsScreen {...props} />
  );

  // Pinned: the nav bar stays at the top while the screen scrolls under it, as in iOS and
  // Material apps. The page background fills the gaps around the simulation alert.
  const header = (
    <Box sticky width="full" className="bg-[var(--ss-page-bg)]">
    <Column gap="none">
      <NavBar
        size="small"
        title={title}
        subtitle={sim === 'normal' ? undefined : `Simulating: ${simLabel[sim]}`}
        leading={
          projectId ? (
            <IconButton aria-label="Back to projects" icon={<Icon name="chevronStart" />} variant="ghost" onPress={() => go('projects')} />
          ) : undefined
        }
        actions={
          <Row gap="2xs">
            <Tooltip content="Search and commands (⌘K)">
              <IconButton aria-label="Open command palette" icon={<Icon name="search" />} variant="ghost" onPress={() => setPaletteOpen(true)} />
            </Tooltip>
            <Notifications />
          </Row>
        }
      />
      <Box paddingX="md" paddingY="2xs">
        <Breadcrumbs
          items={crumbs}
          onAction={(k) => {
            if (k === 'home') go('dashboard');
            else if (k === 'projects') go('projects');
          }}
        />
      </Box>
      {sim === 'offline' && (
        <Box paddingX="md" paddingBottom="xs">
          <Alert tone="warning" title="You are offline (simulated)" action={{ label: 'Go online', onPress: () => setSim('normal') }}>
            Requests will fail until you reconnect.
          </Alert>
        </Box>
      )}
      <Separator />
    </Column>
    </Box>
  );

  return (
    <Box ref={setNode} height="full" className="h-[calc(100vh-88px)] min-h-[560px]">
      <AppShell
        fill="parent"
        sidebarLabel="Workspace"
        // The demo picks narrow from its own width, so the bottom nav follows that, not collapseBelow.
        bottomNavVisibility="always"
        bottomNav={
          narrow ? (
            <TabBar
              aria-label="Workspace"
              items={screens.map((s) => ({ id: s.id, label: s.label, icon: <Icon name={s.icon} /> }))}
              selectedKey={screen}
              onSelectionChange={(k) => go(k as Screen)}
            />
          ) : undefined
        }
        sidebar={
          narrow ? undefined : (
            <Sidebar
              aria-label="Workspace"
              header={
                <Row gap="xs" padding="2xs">
                  <Avatar name="Orbit" shape="square" size="md" />
                  <Column gap="none">
                    <Text weight="bold">Orbit</Text>
                    <Text variant="caption" tone="muted">Product team · Team plan</Text>
                  </Column>
                </Row>
              }
              footer={
                <Row gap="xs" padding="2xs">
                  <Avatar name="Jacob Smith" size="sm" status="online" />
                  <Column gap="none">
                    <Text size="sm" weight="bold">Jacob Smith</Text>
                    <Text variant="caption" tone="muted">Owner</Text>
                  </Column>
                </Row>
              }
              sections={[
                { items: screens.slice(0, 3).map((s) => ({ id: s.id, label: s.label, icon: <Icon name={s.icon} />, badge: s.id === 'projects' ? 9 : undefined })) },
                { title: 'Workspace', items: [{ id: 'settings', label: 'Settings', icon: <Icon name="settings" /> }] },
              ]}
              selectedKey={screen}
              onSelectionChange={(k) => go(k as Screen)}
            />
          )
        }
      >
        <Column gap="none" height="full" className="min-w-0">
          {header}
          <Box grow overflow="hidden" className="min-h-0">
            {body}
          </Box>
        </Column>
      </AppShell>
      <CommandPalette isOpen={paletteOpen} onOpenChange={setPaletteOpen} items={paletteItems} placeholder="Jump to a screen, open a project, or run an action" onAction={onAction} />
      <SearchDialog open={searchOpen} setOpen={setSearchOpen} openProject={openProject} />
    </Box>
  );
}

function Notifications() {
  return (
    <Popover
      title="Notifications"
      placement="bottom"
      trigger={<IconButton aria-label="Notifications" icon={<Icon name="bell" />} variant="ghost" />}
    >
      <NotificationList />
    </Popover>
  );
}

function NotificationList() {
  const q = useQuery('notifications', listNotifications);
  if (q.error) {
    return (
      <Alert tone="critical" title="Could not load notifications" action={{ label: 'Retry', onPress: q.refetch }}>
        {q.error.message}
      </Alert>
    );
  }
  if (!q.data) {
    return (
      <Row gap="xs" justify="center" padding="md">
        <ProgressCircle size="sm" aria-label="Loading notifications" />
        <Text tone="muted" size="sm">Loading…</Text>
      </Row>
    );
  }
  return (
    <Column gap="xs">
      <List
        aria-label="Notifications"
        items={q.data.map((n) => ({
          id: n.id,
          title: n.title,
          subtitle: `${n.body} · ${n.when}`,
          trailing: <Badge tone={n.tone} />,
        }))}
      />
      <Button size="sm" variant="ghost" onPress={() => toast({ title: 'All notifications marked as read' })}>Mark all as read</Button>
    </Column>
  );
}

function SearchDialog({ open, setOpen, openProject }: { open: boolean; setOpen: (o: boolean) => void; openProject: (id: string) => void }) {
  const [text, setText] = useState('');
  const [debounced, setDebounced] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setDebounced(text), 300);
    return () => clearTimeout(t);
  }, [text]);
  return (
    <Dialog
      trigger={<></>}
      isOpen={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setText('');
      }}
      title="Search everything"
      description="Projects, tasks and people."
      size="md"
      secondaryAction={{ label: 'Close' }}
    >
      <Column gap="md">
        <SearchField aria-label="Search everything" placeholder="Try “billing”, “Priya” or “iOS”" value={text} onChange={setText} />
        {debounced.trim() && <Results q={debounced} onOpen={(id) => { setOpen(false); openProject(id); }} />}
      </Column>
    </Dialog>
  );
}

function Results({ q, onOpen }: { q: string; onOpen: (projectId: string) => void }) {
  const query = useQuery(`search-${q}`, () => searchEverything(q));
  if (query.error) {
    return (
      <Alert tone="critical" title="Search failed" action={{ label: 'Retry', onPress: query.refetch }}>
        {query.error.message}
      </Alert>
    );
  }
  if (!query.data) return <Row gap="xs"><ProgressCircle size="sm" aria-label="Searching" /><Text tone="muted" size="sm">Searching…</Text></Row>;
  if (!query.data.length) return <EmptyState icon={<Icon name="search" />} title="No results" description={`Nothing matches “${q}”.`} />;
  return (
    <List
      aria-label="Search results"
      items={query.data.map((h) => ({
        id: `${h.kind}:${h.id}`,
        title: h.title,
        subtitle: `${h.kind === 'project' ? 'Project' : h.kind === 'task' ? 'Task' : 'Person'} · ${h.subtitle}`,
        leading: <Icon name={h.kind === 'project' ? 'folder' : h.kind === 'task' ? 'check' : 'person'} />,
        hasChevron: !!h.projectId,
        isDisabled: !h.projectId,
      }))}
      onAction={(k) => {
        const hit = query.data!.find((h) => `${h.kind}:${h.id}` === k);
        if (hit?.projectId) onOpen(hit.projectId);
      }}
    />
  );
}
