'use client';
import { useMemo, useState } from 'react';
import { CalendarDate, type DateValue } from '@internationalized/date';
import {
  Avatar, Badge, Box, Button, CheckboxGroup, Column, ContextMenu, DateRangePicker, Dialog, EmptyState, Fab, Heading, Icon, IconButton, List,
  Menu, Pagination, ProgressBar, Row, SearchField, Select, Sheet, Slider, Spacer, TagGroup, Table, Text, TextField, toast,
  type Item, type Selection, type SortDescriptor, type TableColumn,
} from '@shiftshape/core';
import { createProject, deleteProjects, duplicateProject, listProjects, restoreProjects, updateProjects } from '../api';
import { fmtDate, projectStatuses, seedMembers, usd, ME, type Project, type ProjectStatus } from '../data';
import { useMutation, useQuery } from '../hooks';
import { ErrorAlert, Page, SkeletonRows, statusTone, type ScreenProps } from '../shared';

const PAGE_SIZE = 6;
const BUDGET_MAX = 350000;
const tags = ['Web', 'Mobile', 'Design', 'Infra', 'Data'];
const owners = ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8'];

const rowItems: Item[] = [
  { id: 'open', label: 'Open', icon: <Icon name="folder" /> },
  { id: 'duplicate', label: 'Duplicate', icon: <Icon name="copy" /> },
  { id: 'archive', label: 'Archive', icon: <Icon name="download" /> },
  { id: 'delete', label: 'Delete…', icon: <Icon name="trash" />, isDestructive: true, separatorBefore: true },
];

export default function Projects({ narrow, openProject }: ScreenProps) {
  const q = useQuery('projects', listProjects);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<string>('all');
  const [tagSel, setTagSel] = useState<Selection>(new Set());
  const [range, setRange] = useState<{ start: DateValue; end: DateValue } | null>(null);
  const [budget, setBudget] = useState<number[]>([0, BUDGET_MAX]);
  const [ownerSel, setOwnerSel] = useState<string[]>([]);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<SortDescriptor>({ column: 'name', direction: 'ascending' });
  const [sel, setSel] = useState<Selection>(new Set());
  const [confirm, setConfirm] = useState<string[] | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [newName, setNewName] = useState('');

  const tagKeys = tagSel === 'all' ? tags : [...tagSel].map(String);
  const advancedCount = (range ? 1 : 0) + (budget[0] > 0 || budget[1] < BUDGET_MAX ? 1 : 0) + (ownerSel.length ? 1 : 0);
  const filtersActive = !!search || status !== 'all' || tagKeys.length > 0 || advancedCount > 0;

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    const k = sort.column as string;
    const val = (p: Project): string | number =>
      k === 'owner' ? seedMembers.find((m) => m.id === p.ownerId)?.name ?? '' : ((p as unknown as Record<string, string | number>)[k] ?? '');
    return (q.data ?? [])
      .filter((p) => {
        if (s && !`${p.name} ${p.code} ${p.summary}`.toLowerCase().includes(s)) return false;
        if (status !== 'all' ? p.status !== status : p.status === 'Archived') return false;
        if (tagKeys.length && !tagKeys.some((t) => p.tags.includes(t))) return false;
        if (range && (p.due < range.start.toString() || p.due > range.end.toString())) return false;
        if (p.budget < budget[0] || p.budget > budget[1]) return false;
        if (ownerSel.length && !ownerSel.includes(p.ownerId)) return false;
        return true;
      })
      .sort((a, b) => (val(a) < val(b) ? -1 : val(a) > val(b) ? 1 : 0) * (sort.direction === 'descending' ? -1 : 1));
  }, [q.data, search, status, tagKeys.join(), range, budget, ownerSel, sort, filtersActive]); // eslint-disable-line react-hooks/exhaustive-deps

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageNo = Math.min(page, totalPages);
  const pageRows = filtered.slice((pageNo - 1) * PAGE_SIZE, pageNo * PAGE_SIZE);
  const selectedIds = sel === 'all' ? pageRows.map((p) => p.id) : [...sel].map(String);

  const reset = () => {
    setSearch('');
    setStatus('all');
    setTagSel(new Set());
    setRange(null);
    setBudget([0, BUDGET_MAX]);
    setOwnerSel([]);
    setPage(1);
  };

  const failed = (what: string, retry: () => void) => (e: Error) =>
    toast({ title: `Could not ${what}`, description: e.message, tone: 'critical', action: { label: 'Retry', onPress: retry } });

  const archive = useMutation((ids: string[]) => updateProjects(ids, { status: 'Archived' }));
  const remove = useMutation((ids: string[]) => deleteProjects(ids));
  const duplicate = useMutation((id: string) => duplicateProject(id));
  const create = useMutation((name: string) => createProject(name, ME));

  const doArchive = (ids: string[]) => {
    const before = (q.data ?? []).filter((p) => ids.includes(p.id)).map((p) => [p.id, p.status] as const);
    archive.mutate(ids, {
      onSuccess: () => {
        q.refetch();
        setSel(new Set());
        toast({
          title: ids.length === 1 ? 'Project archived' : `${ids.length} projects archived`,
          action: {
            label: 'Undo',
            onPress: () => {
              Promise.all(projectStatuses.map((st) => {
                const back = before.filter(([, s]) => s === st).map(([id]) => id);
                return back.length ? updateProjects(back, { status: st as ProjectStatus }) : undefined;
              })).then(q.refetch, () => toast({ title: 'Undo failed', tone: 'critical' }));
            },
          },
        });
      },
      onError: failed('archive', () => doArchive(ids)),
    });
  };
  const doDelete = (ids: string[], close: () => void) => {
    remove.mutate(ids, {
      onSuccess: () => {
        close();
        setConfirm(null);
        setSel(new Set());
        q.refetch();
        toast({
          title: ids.length === 1 ? 'Project deleted' : `${ids.length} projects deleted`,
          tone: 'critical',
          action: { label: 'Undo', onPress: () => restoreProjects().then(q.refetch, () => toast({ title: 'Undo failed', tone: 'critical' })) },
        });
      },
      onError: failed('delete', () => doDelete(ids, close)),
    });
  };
  const doDuplicate = (id: string) =>
    duplicate.mutate(id, {
      onSuccess: (p) => {
        q.refetch();
        toast({ title: 'Project duplicated', description: p.name, tone: 'positive' });
      },
      onError: failed('duplicate', () => doDuplicate(id)),
    });

  const onRowAction = (id: string) => (k: string | number) => {
    if (k === 'open') openProject(id);
    else if (k === 'duplicate') doDuplicate(id);
    else if (k === 'archive') doArchive([id]);
    else if (k === 'delete') setConfirm([id]);
  };

  const columns: TableColumn<Project>[] = [
    {
      id: 'name', title: 'Project', allowsSorting: true, isRowHeader: true, width: 190,
      accessor: (p) => (
        <ContextMenu items={rowItems} onAction={onRowAction(p.id)}>
          <Column gap="none">
            <Text weight="bold" truncate>{p.name}</Text>
            <Text variant="caption" tone="muted">{p.code} · {p.tags.join(', ')}</Text>
          </Column>
        </ContextMenu>
      ),
    },
    { id: 'status', title: 'Status', allowsSorting: true, width: 100, accessor: (p) => <Badge tone={statusTone[p.status]}>{p.status}</Badge> },
    {
      id: 'owner', title: 'Owner', allowsSorting: true, width: 160,
      accessor: (p) => (
        <Row gap="xs">
          <Avatar name={seedMembers.find((m) => m.id === p.ownerId)?.name ?? '?'} size="sm" />
          <Text truncate>{seedMembers.find((m) => m.id === p.ownerId)?.name}</Text>
        </Row>
      ),
    },
    { id: 'progress', title: 'Progress', allowsSorting: true, width: 120, accessor: (p) => <ProgressBar aria-label={`${p.name} progress`} value={p.progress} /> },
    { id: 'budget', title: 'Budget', allowsSorting: true, align: 'end', width: 110, accessor: (p) => usd(p.budget) },
    { id: 'due', title: 'Due', allowsSorting: true, width: 100, accessor: (p) => fmtDate(p.due) },
    {
      id: 'actions', title: 'Actions', align: 'end', width: 90,
      accessor: (p) => (
        <Menu
          placement="bottom end"
          trigger={<IconButton variant="ghost" size="sm" icon={<Icon name="more" />} aria-label={`Actions for ${p.name}`} />}
          items={rowItems}
          onAction={onRowAction(p.id)}
        />
      ),
    },
  ];

  const bulkItems: Item[] = [
    { id: 'archive', label: 'Archive selected', icon: <Icon name="download" /> },
    { id: 'delete', label: 'Delete selected…', icon: <Icon name="trash" />, isDestructive: true, separatorBefore: true },
  ];

  const empty = (
    <EmptyState
      icon={<Icon name="search" />}
      title={filtersActive ? 'No projects match these filters' : 'No projects yet'}
      description={filtersActive ? 'Try removing a filter or searching for a different name.' : 'Create a project to start planning work.'}
      action={filtersActive ? <Button variant="outline" onPress={reset}>Clear filters</Button> : <Button onPress={() => setNewOpen(true)}>New project</Button>}
    />
  );

  const filterSheet = (
    <Sheet
      isOpen={sheetOpen}
      onOpenChange={setSheetOpen}
      placement={narrow ? 'bottom' : 'end'}
      showHandle
      title="Advanced filters"
      trigger={<Button variant="outline" iconStart={<Icon name="filter" />}>Filters{advancedCount ? ` (${advancedCount})` : ''}</Button>}
    >
      <Column gap="lg">
        <DateRangePicker label="Due between" value={range} onChange={setRange} minValue={new CalendarDate(2026, 1, 1)} maxValue={new CalendarDate(2027, 12, 31)} />
        <Slider
          label="Budget"
          value={budget}
          onChange={(v) => setBudget(v as number[])}
          minValue={0}
          maxValue={BUDGET_MAX}
          step={10000}
          showValue
          formatOptions={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
        />
        <CheckboxGroup
          label="Owner"
          value={ownerSel}
          onChange={setOwnerSel}
          options={owners.map((id) => ({ value: id, label: seedMembers.find((m) => m.id === id)!.name }))}
        />
        <Row gap="xs">
          <Button variant="ghost" onPress={() => { setRange(null); setBudget([0, BUDGET_MAX]); setOwnerSel([]); }}>Reset</Button>
          <Spacer />
          <Button onPress={() => setSheetOpen(false)}>Show {filtered.length} results</Button>
        </Row>
      </Column>
    </Sheet>
  );

  return (
    <Page>
      <Row gap="sm" wrap>
        <Column gap="3xs" grow>
          <Heading level={1} size="lg">Projects</Heading>
          <Text tone="muted">{q.data ? `${filtered.length} of ${q.data.length} projects` : q.error ? 'Unavailable' : 'Loading projects…'}</Text>
        </Column>
        {!narrow && <Button iconStart={<Icon name="add" />} onPress={() => setNewOpen(true)}>New project</Button>}
      </Row>

      <Column gap="sm">
        <Row gap="sm" wrap>
          <Box grow className="min-w-[200px] max-w-md">
            <SearchField aria-label="Search projects" placeholder="Search projects" value={search} onChange={(v) => { setSearch(v); setPage(1); }} />
          </Box>
          <Box className="w-44 shrink-0">
            <Select
              aria-label="Status"
              selectedKey={status}
              onSelectionChange={(k) => { setStatus(String(k)); setPage(1); }}
              items={[{ id: 'all', label: 'All statuses' }, ...projectStatuses.map((s) => ({ id: s, label: s }))]}
            />
          </Box>
          {filterSheet}
          {selectedIds.length > 0 && !narrow && (
            <Menu
              trigger={<Button variant="secondary" iconEnd={<Icon name="chevronDown" />}>Bulk actions ({selectedIds.length})</Button>}
              items={bulkItems}
              onAction={(k) => (k === 'archive' ? doArchive(selectedIds) : setConfirm(selectedIds))}
            />
          )}
        </Row>
        <TagGroup
          label="Tags"
          selectionMode="multiple"
          selectedKeys={tagSel}
          onSelectionChange={(k) => { setTagSel(k); setPage(1); }}
          items={tags.map((t) => ({ id: t, label: t }))}
        />
      </Column>

      {q.error ? (
        <ErrorAlert error={q.error} onRetry={q.refetch} title="Could not load projects" />
      ) : q.isLoading ? (
        <SkeletonRows rows={6} />
      ) : filtered.length === 0 ? (
        empty
      ) : narrow ? (
        <List
          aria-label="Projects"
          variant="inset"
          items={pageRows.map((p) => ({
            id: p.id,
            title: p.name,
            subtitle: `${p.code} · due ${fmtDate(p.due)} · ${p.progress}%`,
            leading: <Avatar name={seedMembers.find((m) => m.id === p.ownerId)?.name ?? '?'} size="sm" />,
            trailing: <Badge tone={statusTone[p.status]}>{p.status}</Badge>,
            hasChevron: true,
          }))}
          onAction={(k) => openProject(String(k))}
        />
      ) : (
        <Box overflow="auto" width="full">
          <Table
            aria-label="Projects"
            columns={columns}
            rows={pageRows}
            selectionMode="multiple"
            selectedKeys={sel}
            onSelectionChange={setSel}
            sortDescriptor={sort}
            onSortChange={setSort}
            onRowAction={(k) => openProject(String(k))}
            allowsResizing
            emptyState={empty}
          />
        </Box>
      )}

      {filtered.length > PAGE_SIZE && <Row justify="center"><Pagination page={pageNo} totalPages={totalPages} onPageChange={setPage} /></Row>}

      <Dialog
        trigger={<></>}
        role="alertdialog"
        icon={<Icon name="warning" />}
        isOpen={!!confirm}
        onOpenChange={(o) => !o && setConfirm(null)}
        title={confirm && confirm.length > 1 ? `Delete ${confirm.length} projects?` : 'Delete this project?'}
        description={
          confirm?.length === 1
            ? `“${q.data?.find((p) => p.id === confirm[0])?.name ?? 'This project'}” and all of its tasks and files will be removed. You can undo for a few seconds afterwards.`
            : 'The selected projects and all of their tasks and files will be removed.'
        }
        primaryAction={{ label: remove.isPending ? 'Deleting…' : 'Delete', tone: 'critical', onPress: (close) => confirm && !remove.isPending && doDelete(confirm, close) }}
        secondaryAction={{ label: 'Cancel' }}
      />

      <Dialog
        trigger={<></>}
        isOpen={newOpen}
        onOpenChange={setNewOpen}
        title="New project"
        description="Pick a name. You can change the owner, dates and budget later."
        size="md"
        primaryAction={{
          label: create.isPending ? 'Creating…' : 'Create project',
          onPress: (close) => {
            if (!newName.trim()) return toast({ title: 'Name is required', tone: 'warning' });
            create.mutate(newName.trim(), {
              onSuccess: (p) => {
                close();
                setNewName('');
                q.refetch();
                toast({ title: 'Project created', description: p.name, tone: 'positive', action: { label: 'Open', onPress: () => openProject(p.id) } });
              },
              onError: failed('create the project', () => undefined),
            });
          },
        }}
        secondaryAction={{ label: 'Cancel' }}
      >
        <TextField label="Project name" placeholder="e.g. Orion Mobile Web" value={newName} onChange={setNewName} autoFocus isRequired />
      </Dialog>

      {narrow && <Row justify="end"><Fab icon={<Icon name="add" />} aria-label="New project" onPress={() => setNewOpen(true)} /></Row>}
    </Page>
  );
}
