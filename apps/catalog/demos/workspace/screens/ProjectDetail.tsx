'use client';
import { useState } from 'react';
import { CalendarDate, type DateValue } from '@internationalized/date';
import {
  Accordion, Alert, Avatar, AvatarGroup, Badge, Button, Card, Checkbox, Column, DatePicker, Dialog, EmptyState, Fab, Grid, Heading, Icon,
  IconButton, List, Menu, Meter, ProgressBar, ProgressCircle, RadioGroup, Row, Select, Skeleton, Spacer, Steps, TagField, Tabs, Text, TextField,
  ToggleButton, Tree, toast, type Item, type TreeNode,
} from '@shapeshift/core';
import { createTask, getProject, inviteMembers, listFiles, listMembers, listTasks, removeMember, updateMemberRole, updateTask, uploadFile } from '../api';
import { fmtDate, roles, seedMembers, usd, type FileNode, type Member, type Priority, type Role, type Task } from '../data';
import { useMutation, useQuery } from '../hooks';
import { ErrorAlert, Page, SkeletonRows, statusTone } from '../shared';

const priorityTone = { High: 'critical', Medium: 'warning', Low: 'neutral' } as const;

export default function ProjectDetail({ projectId, narrow }: { projectId: string; narrow: boolean }) {
  const q = useQuery(`project-${projectId}`, () => getProject(projectId));
  if (q.error) {
    return (
      <Page>
        <ErrorAlert error={q.error} onRetry={q.refetch} title="Could not load this project" />
      </Page>
    );
  }
  const p = q.data;
  return (
    <Page>
      <Column gap="xs">
        {p ? (
          <>
            <Row gap="sm" wrap>
              <Heading level={1} size="lg">{p.name}</Heading>
              <Badge tone={statusTone[p.status]}>{p.status}</Badge>
            </Row>
            <Text tone="muted">{p.summary}</Text>
          </>
        ) : (
          <>
            <Skeleton shape="rect" width={240} height={32} />
            <Skeleton shape="text" lines={2} />
          </>
        )}
      </Column>
      {p ? (
        <Tabs
          aria-label="Project sections"
          tabs={[
            { id: 'overview', label: 'Overview', icon: <Icon name="home" />, content: <Overview project={p} narrow={narrow} /> },
            { id: 'tasks', label: 'Tasks', icon: <Icon name="check" />, content: <TasksTab projectId={p.id} narrow={narrow} /> },
            { id: 'files', label: 'Files', icon: <Icon name="folder" />, content: <FilesTab projectId={p.id} /> },
            { id: 'members', label: 'Members', icon: <Icon name="person" />, content: <MembersTab projectId={p.id} /> },
          ]}
        />
      ) : (
        <Row gap="sm"><ProgressCircle size="sm" aria-label="Loading project" /><Text tone="muted">Loading project…</Text></Row>
      )}
    </Page>
  );
}

/* --------------------------------------------------------------- overview */

function Overview({ project: p, narrow }: { project: NonNullable<ReturnType<typeof getProject> extends Promise<infer T> ? T : never>; narrow: boolean }) {
  const stage = p.progress >= 80 ? 'launch' : p.progress >= 50 ? 'beta' : p.progress >= 25 ? 'design' : 'kickoff';
  const team = p.memberIds.map((id) => seedMembers.find((m) => m.id === id)?.name ?? 'Invited member');
  const owner = seedMembers.find((m) => m.id === p.ownerId);
  const spentPct = (p.spent / p.budget) * 100;
  return (
    <Column gap="lg" paddingY="md">
      <Card title="Milestones" subtitle={`${fmtDate(p.start, true)} to ${fmtDate(p.due, true)}`}>
        <Steps
          aria-label="Project milestones"
          orientation={narrow ? 'vertical' : 'horizontal'}
          currentKey={stage}
          steps={[
            { id: 'kickoff', label: 'Kickoff', description: fmtDate(p.start) },
            { id: 'design', label: 'Design freeze', description: 'Specs signed off' },
            { id: 'beta', label: 'Beta', description: 'Invite-only rollout' },
            { id: 'launch', label: 'Launch', description: fmtDate(p.due) },
          ]}
        />
      </Card>
      <Grid minColumnWidth="sm" gap="md" align="stretch">
        <Card title="Budget" subtitle={`${usd(p.spent)} of ${usd(p.budget)}`}>
          <Meter label="Spent" value={spentPct} thresholds={{ warning: 75, critical: 90 }} showValue formatOptions={{ maximumFractionDigits: 0, style: 'unit', unit: 'percent' }} />
        </Card>
        <Card title="Progress" subtitle={`${p.progress}% complete`}>
          <ProgressBar aria-label="Overall progress" value={p.progress} />
        </Card>
        <Card title="Owner" subtitle={owner?.title}>
          <Row gap="sm"><Avatar name={owner?.name ?? '?'} status={owner?.status} /><Text weight="bold">{owner?.name}</Text></Row>
        </Card>
        <Card title="Team" subtitle={`${team.length} people`}>
          <AvatarGroup people={team.map((name) => ({ name }))} max={4} />
        </Card>
      </Grid>
      <Card title="Notes and FAQ">
        <Accordion
          defaultExpandedKeys={['scope']}
          items={[
            { id: 'scope', title: 'What is in scope?', content: <Text>{p.summary} Anything outside that needs a change request approved by {owner?.name}.</Text> },
            { id: 'measure', title: 'How is progress measured?', content: <Text>Progress is the share of story points completed against the current plan, updated every night at 2:00 AM MT.</Text> },
            { id: 'review', title: 'Notes from the last review', content: <Text>Dec 3 review: scope is stable, two risks tracked (vendor SDK update, holiday staffing). Next review is Dec 17.</Text> },
          ]}
        />
      </Card>
    </Column>
  );
}

/* ------------------------------------------------------------------ tasks */

function TasksTab({ projectId, narrow }: { projectId: string; narrow: boolean }) {
  const q = useQuery(`tasks-${projectId}`, () => listTasks(projectId));
  const [showDone, setShowDone] = useState(false);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [assignee, setAssignee] = useState<string>('u1');
  const [priority, setPriority] = useState<string>('Medium');
  const [due, setDue] = useState<DateValue | null>(new CalendarDate(2026, 12, 18));

  const patchLocal = (id: string, status: Task['status']) => q.setData((d) => d?.map((t) => (t.id === id ? { ...t, status } : t)));

  const toggle = useMutation(({ id, status }: { id: string; status: Task['status']; quiet?: boolean }) => updateTask(id, { status }), {
    onMutate: ({ id, status }) => {
      const prev = q.data?.find((t) => t.id === id)?.status ?? 'todo';
      patchLocal(id, status);
      return prev;
    },
    onError: (e, { id, status }, prev) => {
      patchLocal(id, prev);
      toast({ title: 'Could not update task', description: `${e.message} Reverted.`, tone: 'critical', action: { label: 'Retry', onPress: () => toggle.mutate({ id, status }) } });
    },
    onSuccess: (_t, { id, status, quiet }, prev) => {
      if (quiet) return;
      const name = q.data?.find((t) => t.id === id)?.title;
      toast({
        title: status === 'done' ? 'Task completed' : 'Task reopened',
        description: name,
        tone: 'positive',
        action: { label: 'Undo', onPress: () => toggle.mutate({ id, status: prev, quiet: true }) },
      });
    },
  });

  const add = useMutation(() => createTask({ projectId, title: title.trim(), assigneeId: assignee, priority: priority as Priority, due: due?.toString() ?? '2026-12-31' }));

  const tasks = (q.data ?? []).filter((t) => showDone || t.status !== 'done').sort((a, b) => a.due.localeCompare(b.due));
  const doneCount = (q.data ?? []).filter((t) => t.status === 'done').length;

  return (
    <Column gap="md" paddingY="md">
      <Row gap="sm" wrap>
        <Text tone="muted" size="sm">{q.data ? `${q.data.length - doneCount} open · ${doneCount} done` : ' '}</Text>
        <Spacer />
        <ToggleButton isSelected={showDone} onChange={setShowDone} icon={<Icon name="check" />}>Show completed</ToggleButton>
        {!narrow && <Button iconStart={<Icon name="add" />} onPress={() => setOpen(true)}>Add task</Button>}
      </Row>
      {q.error ? (
        <ErrorAlert error={q.error} onRetry={q.refetch} title="Could not load tasks" />
      ) : q.isLoading ? (
        <SkeletonRows rows={5} />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={<Icon name="check" />}
          title={q.data?.length ? 'All caught up' : 'No tasks yet'}
          description={q.data?.length ? `Everything is done. Turn on “Show completed” to see ${doneCount} finished tasks.` : 'Add the first task to get this project moving.'}
          action={<Button onPress={() => setOpen(true)}>Add task</Button>}
        />
      ) : (
        <List
          aria-label="Tasks"
          items={tasks.map((t) => ({
            id: t.id,
            title: t.title,
            subtitle: `${seedMembers.find((m) => m.id === t.assigneeId)?.name ?? 'Unassigned'} · due ${fmtDate(t.due)}`,
            leading: <Checkbox isSelected={t.status === 'done'} onChange={(on) => toggle.mutate({ id: t.id, status: on ? 'done' : 'todo' })} />,
            trailing: (
              <Row gap="xs">
                {t.status === 'doing' && <Badge tone="accent">In progress</Badge>}
                <Badge tone={priorityTone[t.priority]}>{t.priority}</Badge>
              </Row>
            ),
          }))}
        />
      )}

      <Dialog
        trigger={<></>}
        isOpen={open}
        onOpenChange={setOpen}
        title="Add task"
        size="md"
        primaryAction={{
          label: add.isPending ? 'Adding…' : 'Add task',
          onPress: (close) => {
            if (!title.trim()) return toast({ title: 'Give the task a title', tone: 'warning' });
            add.mutate(undefined, {
              onSuccess: (t) => {
                close();
                setTitle('');
                q.setData((d) => [...(d ?? []), t]);
                toast({ title: 'Task added', description: t.title, tone: 'positive' });
              },
              onError: (e) => toast({ title: 'Could not add task', description: e.message, tone: 'critical' }),
            });
          },
        }}
        secondaryAction={{ label: 'Cancel' }}
      >
        <Column gap="md">
          <TextField label="Title" placeholder="e.g. Review staging build" value={title} onChange={setTitle} autoFocus isRequired />
          <Select
            label="Assignee"
            selectedKey={assignee}
            onSelectionChange={(k) => setAssignee(String(k))}
            items={seedMembers.slice(0, 8).map((m) => ({ id: m.id, label: m.name }))}
          />
          <RadioGroup
            label="Priority"
            orientation="horizontal"
            value={priority}
            onChange={setPriority}
            options={['Low', 'Medium', 'High'].map((v) => ({ value: v, label: v }))}
          />
          <DatePicker label="Due date" value={due} onChange={setDue} />
        </Column>
      </Dialog>

      {narrow && <Row justify="end"><Fab icon={<Icon name="add" />} aria-label="Add task" onPress={() => setOpen(true)} /></Row>}
    </Column>
  );
}

/* ------------------------------------------------------------------ files */

const toNodes = (files: FileNode[]): TreeNode[] =>
  files.map((f) => ({ id: f.id, label: f.size ? `${f.name} · ${f.size}` : f.name, icon: <Icon name={f.children ? 'folder' : 'file'} />, children: f.children ? toNodes(f.children) : undefined }));

const uploadNames = ['roadmap-2027-draft.pdf', 'user-interviews-dec.csv', 'launch-checklist.md', 'hero-illustration.png'];

function FilesTab({ projectId }: { projectId: string }) {
  const q = useQuery(`files-${projectId}`, () => listFiles(projectId));
  const [progress, setProgress] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [count, setCount] = useState(0);
  const up = useMutation((file: string) => uploadFile(projectId, file, setProgress), {
    onSuccess: (node) => {
      setProgress(null);
      q.refetch();
      toast({ title: 'Upload complete', description: node.name, tone: 'positive' });
    },
    onError: () => setProgress(null),
  });
  const start = () => {
    const file = uploadNames[count % uploadNames.length];
    setCount(count + 1);
    setName(file);
    setProgress(0);
    up.mutate(file);
  };
  return (
    <Column gap="md" paddingY="md">
      <Row gap="sm" wrap>
        <Text tone="muted" size="sm">Shared with everyone on this project</Text>
        <Spacer />
        <Button iconStart={<Icon name="download" />} isPending={progress !== null} onPress={start}>Upload file</Button>
      </Row>
      {progress !== null && <ProgressBar label={`Uploading ${name}`} value={progress} showValue />}
      {up.error && <Alert tone="critical" title="Upload failed" action={{ label: 'Try again', onPress: start }}>{up.error.message}</Alert>}
      {q.error ? (
        <ErrorAlert error={q.error} onRetry={q.refetch} title="Could not load files" />
      ) : q.isLoading ? (
        <SkeletonRows rows={4} />
      ) : q.data && q.data.length === 0 ? (
        <EmptyState icon={<Icon name="folder" />} title="No files yet" description="Upload specs, designs and reports so the whole team can find them." action={<Button onPress={start}>Upload file</Button>} />
      ) : (
        <Tree
          aria-label="Project files"
          items={toNodes(q.data ?? [])}
          selectionMode="single"
          defaultExpandedKeys={[`${projectId}-f-design`]}
          onAction={(k) => toast({ title: 'Preparing download', description: String(k).includes('-f-') ? 'Zipping folder…' : 'Starting…' })}
        />
      )}
    </Column>
  );
}

/* ---------------------------------------------------------------- members */

function MembersTab({ projectId }: { projectId: string }) {
  const q = useQuery(`members-${projectId}`, () => listMembers(projectId));
  const [open, setOpen] = useState(false);
  const [emails, setEmails] = useState<string[]>([]);
  const [role, setRole] = useState<string>('Editor');

  const setRoleLocal = (id: string, r: Role) => q.setData((d) => d?.map((m) => (m.id === id ? { ...m, role: r } : m)));
  const changeRole = useMutation(({ id, role: r }: { id: string; role: Role }) => updateMemberRole(id, r), {
    onMutate: ({ id, role: r }) => {
      const prev = q.data?.find((m) => m.id === id)?.role ?? 'Viewer';
      setRoleLocal(id, r);
      return prev;
    },
    onError: (e, { id }, prev) => {
      setRoleLocal(id, prev);
      toast({ title: 'Could not change role', description: `${e.message} Reverted.`, tone: 'critical' });
    },
    onSuccess: (m, _v, prev) =>
      toast({ title: `${m.name} is now ${m.role}`, tone: 'positive', action: { label: 'Undo', onPress: () => { changeRole.mutate({ id: m.id, role: prev }); } } }),
  });
  const invite = useMutation(() => inviteMembers(projectId, emails, role as Role));
  const remove = useMutation((id: string) => removeMember(projectId, id));

  const menuItems = (m: Member): Item[] => [
    ...roles.map((r) => ({ id: r, label: r, isDisabled: m.role === 'Owner' && r !== 'Owner' })),
    { id: 'remove', label: 'Remove from project', icon: <Icon name="trash" />, isDestructive: true, separatorBefore: true, isDisabled: m.role === 'Owner' },
  ];

  return (
    <Column gap="md" paddingY="md">
      <Row gap="sm" wrap>
        <Text tone="muted" size="sm">{q.data ? `${q.data.length} members` : ' '}</Text>
        <Spacer />
        <Button iconStart={<Icon name="add" />} onPress={() => setOpen(true)}>Invite</Button>
      </Row>
      {q.error ? (
        <ErrorAlert error={q.error} onRetry={q.refetch} title="Could not load members" />
      ) : q.isLoading ? (
        <SkeletonRows rows={4} />
      ) : (
        <List
          aria-label="Members"
          items={(q.data ?? []).map((m) => ({
            id: m.id,
            title: m.name,
            subtitle: `${m.title} · ${m.email}`,
            leading: <Avatar name={m.name} status={m.status} />,
            trailing: (
              <Row gap="xs">
                <Badge tone={m.role === 'Owner' ? 'accent' : 'neutral'}>{m.role}</Badge>
                <Menu
                  placement="bottom end"
                  trigger={<IconButton variant="ghost" size="sm" icon={<Icon name="more" />} aria-label={`Change role for ${m.name}`} />}
                  items={menuItems(m)}
                  selectionMode="single"
                  selectedKeys={[m.role]}
                  onAction={(k) => {
                    if (k === 'remove') {
                      remove.mutate(m.id, {
                        onSuccess: () => { q.setData((d) => d?.filter((x) => x.id !== m.id)); toast({ title: `${m.name} removed` }); },
                        onError: (e) => toast({ title: 'Could not remove member', description: e.message, tone: 'critical' }),
                      });
                    } else {
                      changeRole.mutate({ id: m.id, role: k as Role });
                    }
                  }}
                />
              </Row>
            ),
          }))}
        />
      )}

      <Dialog
        trigger={<></>}
        isOpen={open}
        onOpenChange={setOpen}
        title="Invite people"
        description="They get an email with a link to join this project."
        size="md"
        primaryAction={{
          label: invite.isPending ? 'Sending…' : `Send invite${emails.length > 1 ? 's' : ''}`,
          onPress: (close) => {
            if (!emails.length) return toast({ title: 'Add at least one email', tone: 'warning' });
            const bad = emails.find((e) => !/^\S+@\S+\.\S+$/.test(e));
            if (bad) return toast({ title: `“${bad}” is not a valid email`, tone: 'warning' });
            invite.mutate(undefined, {
              onSuccess: (added) => {
                close();
                setEmails([]);
                q.refetch();
                toast({ title: `${added.length} invitation${added.length > 1 ? 's' : ''} sent`, tone: 'positive' });
              },
              onError: (e) => toast({ title: 'Could not send invites', description: e.message, tone: 'critical' }),
            });
          },
        }}
        secondaryAction={{ label: 'Cancel' }}
      >
        <Column gap="md">
          <TagField
            label="Emails"
            description="Press Enter after each address."
            placeholder="name@company.com"
            value={emails}
            onChange={setEmails}
            suggestions={[{ id: 'tomas@orbit.team', label: 'tomas@orbit.team' }, { id: 'lena@orbit.team', label: 'lena@orbit.team' }]}
          />
          <RadioGroup
            label="Role"
            value={role}
            onChange={setRole}
            options={[
              { value: 'Admin', label: 'Admin', description: 'Manage members and settings' },
              { value: 'Editor', label: 'Editor', description: 'Create and edit tasks and files' },
              { value: 'Viewer', label: 'Viewer', description: 'Read-only access' },
            ]}
          />
        </Column>
      </Dialog>
    </Column>
  );
}
