'use client';
/**
 * A full mail app screen built only from @shiftshape/core: no theme-specific
 * code and no styling of components. Layout uses Row/Column/Box; Tailwind only
 * sets the screen height and pane widths. Under md (phones) the folders move into a
 * Sheet and the list and reader take turns filling the screen.
 */
import { useMemo, useState } from 'react';
import {
  Avatar,
  Badge,
  Box,
  Button,
  Column,
  Dialog,
  Heading,
  Icon,
  IconButton,
  List,
  Menu,
  Row,
  SearchField,
  Separator,
  Sheet,
  Sidebar,
  Spacer,
  Surface,
  Text,
  TextField,
  Toolbar,
  Tooltip,
  EmptyState,
  toast,
  type Selection,
} from '@shiftshape/core';

interface Message {
  id: string;
  from: string;
  email: string;
  subject: string;
  preview: string;
  body: string[];
  time: string;
  unread?: boolean;
  label?: { text: string; tone: 'accent' | 'positive' | 'warning' | 'critical' | 'neutral' };
  folder: 'inbox' | 'starred' | 'sent' | 'drafts' | 'trash';
}

const messages: Message[] = [
  {
    id: 'm1', from: 'Priya Raman', email: 'priya@northwind.co', subject: 'Q1 roadmap review: final draft',
    preview: 'Attached the final draft. Two open questions on the mobile timeline before Thursday.',
    body: [
      'Hi Jacob,',
      'Attached is the final draft of the Q1 roadmap. Thanks for the notes on the onboarding section; I folded all of them in.',
      'Two open questions before Thursday’s review: can we commit to the iPad layout in February, and do we still want the export API in this quarter or move it to Q2?',
      'If it’s easier, grab 15 minutes on my calendar tomorrow morning.',
      'Priya',
    ],
    time: '9:41 AM', unread: true, label: { text: 'Work', tone: 'accent' }, folder: 'inbox',
  },
  {
    id: 'm2', from: 'Marcus Chen', email: 'marcus@studio-mc.com', subject: 'Invoice #1043 — December',
    preview: 'Here’s the invoice for the December design sprint. Net 30 as usual.',
    body: ['Hey Jacob,', 'Here’s the invoice for the December design sprint, $8,450.50. Net 30 as usual.', 'Thanks again, great working with the team.', 'Marcus'],
    time: '8:15 AM', unread: true, label: { text: 'Finance', tone: 'positive' }, folder: 'inbox',
  },
  {
    id: 'm3', from: 'GitHub', email: 'noreply@github.com', subject: '[shiftshape] CI passed on main',
    preview: 'All checks have passed for commit 2ee52ff: Apple popover single shape.',
    body: ['All checks have passed.', 'Commit 2ee52ff — Apple popover: single-shape surface with merged arrow.', 'Build: 2m 14s · Lint: 31s · Typecheck: 48s'],
    time: 'Yesterday', folder: 'inbox',
  },
  {
    id: 'm4', from: 'Hannah Okafor', email: 'hannah@okafor.family', subject: 'Saturday hike?',
    preview: 'Weather looks clear. Thinking the Flatirons loop, leaving at 8. You in?',
    body: ['Weather looks clear for Saturday.', 'Thinking the Flatirons loop, leaving at 8 from the trailhead lot. I’ll bring coffee.', 'You in?'],
    time: 'Yesterday', label: { text: 'Family', tone: 'warning' }, folder: 'inbox',
  },
  {
    id: 'm5', from: 'Linear', email: 'notifications@linear.app', subject: 'ENG-482 assigned to you',
    preview: 'Command palette: replace wipe animation with fade. Priority: Medium.',
    body: ['ENG-482 was assigned to you by Ines Duarte.', 'Command palette: replace wipe animation with fade.', 'Priority: Medium · Cycle 24'],
    time: 'Mon', folder: 'inbox',
  },
  {
    id: 'm6', from: 'Delta', email: 'itinerary@delta.com', subject: 'Your trip to Lisbon is confirmed',
    preview: 'DEN → LIS, Jan 14 · Seat 23A · Confirmation HX7Q2P',
    body: ['Your trip is confirmed.', 'DEN → LIS · Wednesday, Jan 14 · Departs 4:55 PM', 'Seat 23A · Confirmation HX7Q2P'],
    time: 'Sun', label: { text: 'Travel', tone: 'neutral' }, folder: 'inbox',
  },
  {
    id: 'm7', from: 'Ines Duarte', email: 'ines@northwind.co', subject: 'Re: Build times write-up',
    preview: 'Love it. Can we add the before/after chart and publish Friday?',
    body: ['Love it.', 'Can we add the before/after chart from the dashboard and publish Friday?'],
    time: 'Dec 2', folder: 'inbox',
  },
];

const folders = [
  { id: 'inbox', label: 'Inbox', icon: <Icon name="mail" />, badge: 2 },
  { id: 'starred', label: 'Starred', icon: <Icon name="star" /> },
  { id: 'sent', label: 'Sent', icon: <Icon name="share" /> },
  { id: 'drafts', label: 'Drafts', icon: <Icon name="edit" />, badge: 1 },
  { id: 'trash', label: 'Trash', icon: <Icon name="trash" /> },
];

const labels = [
  { id: 'l-work', label: 'Work', icon: <Icon name="folder" /> },
  { id: 'l-finance', label: 'Finance', icon: <Icon name="folder" /> },
  { id: 'l-family', label: 'Family', icon: <Icon name="heart" /> },
  { id: 'l-travel', label: 'Travel', icon: <Icon name="folder" /> },
];

function ComposeDialog() {
  return (
    <Dialog
      trigger={
        <Button iconStart={<Icon name="edit" />} isFullWidth>
          Compose
        </Button>
      }
      title="New message"
      size="lg"
      primaryAction={{
        label: 'Send',
        onPress: (close) => {
          close();
          toast({ title: 'Message sent', description: 'To: priya@northwind.co', tone: 'positive', action: { label: 'Undo', onPress: () => toast({ title: 'Send undone' }) } });
        },
      }}
      secondaryAction={{ label: 'Discard', onPress: (close) => close() }}
    >
      <Column gap="md">
        <TextField label="To" type="email" defaultValue="priya@northwind.co" />
        <TextField label="Subject" defaultValue="Re: Q1 roadmap review: final draft" />
        <TextField label="Message" isMultiline rows={6} placeholder="Write your reply…" />
      </Column>
    </Dialog>
  );
}

function Reader({ m, onArchive, onDelete, onBack }: { m: Message; onArchive: () => void; onDelete: () => void; onBack: () => void }) {
  return (
    <Column gap="none" height="full">
      <Row gap="xs" padding="sm">
        <div className="md:hidden">
          <IconButton aria-label="Back to messages" icon={<Icon name="chevronStart" />} variant="ghost" onPress={onBack} />
        </div>
        <Toolbar aria-label="Message actions">
          <Tooltip content="Archive">
            <IconButton aria-label="Archive" icon={<Icon name="folder" />} variant="ghost" onPress={onArchive} />
          </Tooltip>
          <Tooltip content="Delete">
            <IconButton aria-label="Delete" icon={<Icon name="trash" />} variant="ghost" onPress={onDelete} />
          </Tooltip>
          <Tooltip content="Star">
            <IconButton aria-label="Star" icon={<Icon name="star" />} variant="ghost" />
          </Tooltip>
        </Toolbar>
        <Spacer />
        <Menu
          trigger={<IconButton aria-label="More actions" icon={<Icon name="more" />} variant="ghost" />}
          placement="bottom end"
          onAction={(k) => toast({ title: k === 'unread' ? 'Marked as unread' : k === 'mute' ? 'Thread muted' : 'Done' })}
          items={[
            { id: 'unread', label: 'Mark as unread', icon: <Icon name="mail" />, shortcut: '⇧U' },
            { id: 'mute', label: 'Mute thread', icon: <Icon name="bell" /> },
            { id: 'print', label: 'Print', icon: <Icon name="file" />, shortcut: '⌘P' },
            { id: 'block', label: `Block ${m.from}`, icon: <Icon name="error" />, isDestructive: true, separatorBefore: true },
          ]}
        />
      </Row>
      <Separator />
      <Box padding="xl" overflow="auto" grow>
        <Column gap="lg">
          <Column gap="xs">
            <Heading level={2} size="lg">{m.subject}</Heading>
            {m.label && (
              <Row gap="xs">
                <Badge tone={m.label.tone}>{m.label.text}</Badge>
              </Row>
            )}
          </Column>
          <Row gap="sm">
            <Avatar name={m.from} size="lg" />
            <Column gap="3xs" grow>
              <Text weight="bold">{m.from}</Text>
              <Text variant="caption" tone="muted">{m.email} · to me</Text>
            </Column>
            <Text variant="caption" tone="muted">{m.time}</Text>
          </Row>
          <Column gap="sm">
            {m.body.map((p, i) => (
              <Text as="p" key={i}>{p}</Text>
            ))}
          </Column>
          <Row gap="xs">
            <Button variant="secondary" iconStart={<Icon name="share" />} onPress={() => toast({ title: 'Reply drafted' })}>
              Reply
            </Button>
            <Button variant="outline" onPress={() => toast({ title: 'Forward drafted' })}>
              Forward
            </Button>
          </Row>
        </Column>
      </Box>
    </Column>
  );
}

export default function MailDemo() {
  const [folder, setFolder] = useState<string>('inbox');
  const [query, setQuery] = useState('');
  const [items, setItems] = useState(messages);
  const [selected, setSelected] = useState<Selection>(new Set(['m1']));
  // Phones only: which pane fills the screen, and the folders sheet. md: classes ignore both.
  const [pane, setPane] = useState<'list' | 'reader'>('list');
  const [foldersOpen, setFoldersOpen] = useState(false);
  const selectedId = selected === 'all' ? undefined : (Array.from(selected)[0] as string | undefined);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (m) => (folder === 'inbox' ? m.folder === 'inbox' : m.folder === folder) &&
        (!q || `${m.from} ${m.subject} ${m.preview}`.toLowerCase().includes(q)),
    );
  }, [items, folder, query]);
  const current = items.find((m) => m.id === selectedId);

  const remove = (id: string, verb: string) => {
    const m = items.find((x) => x.id === id);
    setItems((xs) => xs.filter((x) => x.id !== id));
    setSelected(new Set());
    setPane('list');
    toast({ title: `Conversation ${verb}`, description: m?.subject, action: { label: 'Undo', onPress: () => m && setItems((xs) => [...xs, m].sort((a, b) => a.id.localeCompare(b.id))) } });
  };

  const sidebar = (
    <Sidebar
      aria-label="Mailboxes"
      header={
        <Column gap="sm" padding="2xs">
          <Row gap="xs">
            <Avatar name="Jacob Smith" size="sm" status="online" />
            <Column gap="none">
              <Text weight="bold" size="sm">Jacob Smith</Text>
              <Text variant="caption" tone="muted">jacob@northwind.co</Text>
            </Column>
          </Row>
          <ComposeDialog />
        </Column>
      }
      sections={[{ items: folders }, { title: 'Labels', items: labels }]}
      selectedKey={folder}
      onSelectionChange={(k) => {
        setFolder(String(k));
        setSelected(new Set());
        setPane('list');
        setFoldersOpen(false);
      }}
    />
  );

  return (
    <Row gap="none" align="stretch" className="h-[calc(100dvh-88px)] min-h-[560px]">
      <Sheet placement="start" title="Mailboxes" isOpen={foldersOpen} onOpenChange={setFoldersOpen}>
        {sidebar}
      </Sheet>
      {/* Sidebar */}
      <Box className="hidden w-64 shrink-0 md:block" height="full">
        {sidebar}
      </Box>

      {/* Message list */}
      {/* The message list keeps a readable minimum width; the reader shrinks first. */}
      <div className={`${pane === 'reader' ? 'hidden md:flex' : 'flex'} min-w-0 flex-1 md:min-w-[320px]`}>
      <Surface variant="raised" radius="none" padding="none" width="full">
        <Column gap="none" height="full">
          <Box paddingX="md" paddingTop="md" paddingBottom="sm">
            <Column gap="sm">
              <Row gap="xs">
                <div className="md:hidden">
                  <IconButton aria-label="Mailboxes" icon={<Icon name="menu" />} variant="ghost" size="sm" onPress={() => setFoldersOpen(true)} />
                </div>
                <Heading level={1} size="md">{folders.find((f) => f.id === folder)?.label ?? 'Label'}</Heading>
                <Text tone="muted" size="sm">{visible.filter((m) => m.unread).length} unread</Text>
                <Spacer />
                <Tooltip content="Filter">
                  <IconButton aria-label="Filter" icon={<Icon name="filter" />} variant="ghost" size="sm" />
                </Tooltip>
              </Row>
              <SearchField aria-label="Search mail" placeholder="Search mail" value={query} onChange={setQuery} />
            </Column>
          </Box>
          <Box overflow="auto" grow>
            {visible.length ? (
              <List
                aria-label="Messages"
                selectionMode="single"
                selectedKeys={selected}
                onSelectionChange={(s) => {
                  setSelected(s);
                  setPane('reader');
                }}
                items={visible.map((m) => ({
                  id: m.id,
                  title: m.subject,
                  subtitle: `${m.from} — ${m.preview}`,
                  leading: <Avatar name={m.from} size="sm" />,
                  trailing: (
                    <Column gap="3xs" align="end">
                      <Text variant="caption" tone="muted">{m.time}</Text>
                      {m.unread && <Badge tone="accent" />}
                    </Column>
                  ),
                }))}
              />
            ) : (
              <Box padding="xl">
                <EmptyState icon={<Icon name="search" />} title="No messages" description={query ? `Nothing matches “${query}”.` : 'This folder is empty.'} />
              </Box>
            )}
          </Box>
        </Column>
      </Surface>
      </div>

      {/* Reader */}
      {/* A Row stretches its child to full height, which Surface has no prop for. */}
      <div className={`${pane === 'list' ? 'hidden md:flex' : 'flex'} w-full min-w-0 md:w-[46%] md:min-w-[340px] md:shrink`}>

        <Surface variant="base" radius="none" width="full">
          {current ? (
            <Reader m={current} onArchive={() => remove(current.id, 'archived')} onDelete={() => remove(current.id, 'deleted')} onBack={() => setPane('list')} />
          ) : (
            <Column align="center" justify="center" height="full">
              <EmptyState icon={<Icon name="mail" />} title="No message selected" description="Pick a conversation to read it." />
            </Column>
          )}
        </Surface>
      </div>
    </Row>
  );
}
