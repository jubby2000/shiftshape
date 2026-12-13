'use client';
import { useMemo, useState } from 'react';
import { Table, Badge, Button, Icon, SearchField, Menu, IconButton, toast, type Selection, type SortDescriptor, type TableColumn, type Tone } from '@shiftshape/core';
import { Section } from './Section';

type Invoice = { id: string; client: string; email: string; issued: string; amount: number; status: 'Paid' | 'Pending' | 'Overdue' | 'Draft' };

const invoices: Invoice[] = [
  { id: 'INV-1042', client: 'Bluebird Cafe', email: 'ap@bluebird.cafe', issued: '2026-11-02', amount: 1240, status: 'Paid' },
  { id: 'INV-1043', client: 'Northwind Traders', email: 'billing@northwind.com', issued: '2026-11-05', amount: 8450.5, status: 'Pending' },
  { id: 'INV-1044', client: 'Globex Corporation', email: 'finance@globex.com', issued: '2026-10-21', amount: 3200, status: 'Overdue' },
  { id: 'INV-1045', client: 'Harbor Labs', email: 'accounts@harborlabs.com', issued: '2026-11-18', amount: 560, status: 'Paid' },
  { id: 'INV-1046', client: 'Initech', email: 'pay@initech.io', issued: '2026-11-25', amount: 12999, status: 'Draft' },
  { id: 'INV-1047', client: 'Umbrella Health', email: 'ap@umbrella.health', issued: '2026-12-01', amount: 2275.25, status: 'Pending' },
];

const tone: Record<Invoice['status'], Tone> = { Paid: 'positive', Pending: 'warning', Overdue: 'critical', Draft: 'neutral' };
const usd = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

const basicCols: TableColumn<Invoice>[] = [
  { id: 'id', title: 'Invoice', accessor: (r) => r.id, isRowHeader: true },
  { id: 'client', title: 'Client', accessor: (r) => r.client },
  { id: 'amount', title: 'Amount', accessor: (r) => usd(r.amount), align: 'end' },
];

export default function TableDemo() {
  const [sort, setSort] = useState<SortDescriptor>({ column: 'issued', direction: 'descending' });
  const [sel, setSel] = useState<Selection>(new Set(['INV-1044']));
  const [q, setQ] = useState('');
  const rows = useMemo(() => {
    const f = invoices.filter((r) => (r.client + r.id).toLowerCase().includes(q.toLowerCase()));
    const k = sort.column as keyof Invoice;
    return [...f].sort((a, b) => (a[k] < b[k] ? -1 : a[k] > b[k] ? 1 : 0) * (sort.direction === 'descending' ? -1 : 1));
  }, [sort, q]);
  const count = sel === 'all' ? rows.length : sel.size;
  const cols: TableColumn<Invoice>[] = [
    { id: 'id', title: 'Invoice', accessor: (r) => r.id, isRowHeader: true, allowsSorting: true, width: 120 },
    { id: 'client', title: 'Client', accessor: (r) => r.client, allowsSorting: true, width: 200 },
    { id: 'issued', title: 'Issued', accessor: (r) => r.issued, allowsSorting: true, width: 130 },
    { id: 'status', title: 'Status', accessor: (r) => <Badge tone={tone[r.status]}>{r.status}</Badge>, width: 110 },
    { id: 'amount', title: 'Amount', accessor: (r) => usd(r.amount), allowsSorting: true, align: 'end', width: 130 },
    {
      id: 'actions',
      title: '',
      accessor: (r) => (
        <Menu
          placement="bottom end"
          trigger={<IconButton variant="ghost" size="sm" icon={<Icon name="more" />} aria-label={`Actions for ${r.id}`} />}
          items={[{ id: 'send', label: 'Send reminder', icon: <Icon name="mail" /> }, { id: 'dl', label: 'Download PDF', icon: <Icon name="download" /> }, { id: 'void', label: 'Void', isDestructive: true, separatorBefore: true }]}
          onAction={(k) => toast({ title: `${k}: ${r.id}` })}
        />
      ),
      align: 'end',
      width: 60,
    },
  ];
  return (
    <>
      <Section title="Densities" layout="column">
        {(['compact', 'regular', 'spacious'] as const).map((d) => (
          <div key={d} className="w-full max-w-xl">
            <Table aria-label={`Invoices ${d}`} density={d} columns={basicCols} rows={invoices.slice(0, 3)} />
          </div>
        ))}
      </Section>
      <Section title="Single selection + row action" layout="block">
        <div className="max-w-xl">
          <Table aria-label="Pick an invoice" selectionMode="single" columns={basicCols} rows={invoices.slice(0, 4)} onRowAction={(k) => toast({ title: `Open ${k}` })} />
        </div>
      </Section>
      <Section title="Totals row" note="footerRow stays last when sorting and cannot be selected" layout="block">
        <div className="max-w-xl">
          <Table
            aria-label="Invoices with total"
            columns={basicCols.map((c) => ({ ...c, allowsSorting: true }))}
            rows={invoices.slice(0, 4)}
            footerRow={{ [basicCols[0].id]: 'Total', [basicCols[basicCols.length - 1].id]: '$13,450.50' }}
          />
        </div>
      </Section>
      <Section title="Resizable columns" layout="block">
        <div className="max-w-3xl">
          <Table aria-label="Resizable" allowsResizing columns={cols.slice(0, 5)} rows={invoices.slice(0, 4)} />
        </div>
      </Section>
      <Section title="Row links and tones" note="rowHref makes a row a link; rowTone tints it by status (neutral dims it)" layout="block">
        <div className="max-w-xl">
          <Table
            aria-label="Invoices by status"
            columns={basicCols}
            rows={invoices.slice(0, 5)}
            rowHref={(r) => `#invoice-${r.id}`}
            rowTone={(r) => (r.status === 'Overdue' ? 'critical' : r.status === 'Draft' ? 'neutral' : r.status === 'Pending' ? 'warning' : undefined)}
          />
        </div>
      </Section>
      <Section title="Empty" layout="block">
        <div className="max-w-xl">
          <Table aria-label="No invoices" columns={basicCols} rows={[]} emptyState="No invoices match your filters." />
        </div>
      </Section>
      <Section title="In context" note="Sortable, selectable invoices with status badges and bulk actions" layout="block">
        <div className="flex max-w-4xl flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="w-64">
              <SearchField aria-label="Search invoices" placeholder="Search invoices" value={q} onChange={setQ} />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {count > 0 && <span className="opacity-70">{count} selected</span>}
              <Button variant="outline" isDisabled={count === 0} iconStart={<Icon name="mail" />}>Send reminders</Button>
              <Button iconStart={<Icon name="add" />}>New invoice</Button>
            </div>
          </div>
          <Table
            aria-label="Invoices"
            columns={cols}
            rows={rows}
            selectionMode="multiple"
            selectedKeys={sel}
            onSelectionChange={setSel}
            sortDescriptor={sort}
            onSortChange={setSort}
            onRowAction={(k) => toast({ title: `Open ${k}` })}
            emptyState={`No invoices match “${q}”.`}
          />
        </div>
      </Section>
    </>
  );
}
