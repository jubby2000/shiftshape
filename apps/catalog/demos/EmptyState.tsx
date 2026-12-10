'use client';
import { EmptyState, Icon, Button, Table, Card } from '@shiftshape/core';
import { Section } from './Section';

export default function EmptyStateDemo() {
  return (
    <>
      <Section title="Full" layout="grid">
        <EmptyState
          icon={<Icon name="mail" size={40} />}
          title="Inbox zero"
          description="You’re all caught up. New messages will appear here."
          action={<Button variant="outline">Refresh</Button>}
        />
        <EmptyState
          icon={<Icon name="folder" size={40} />}
          title="No projects yet"
          description="Projects group your files, tasks and people."
          action={<Button iconStart={<Icon name="add" />}>New project</Button>}
        />
      </Section>
      <Section title="Minimal" layout="grid">
        <EmptyState title="No results" />
        <EmptyState icon={<Icon name="search" size={40} />} title="No matches for “quarterly”" description="Try a different keyword or clear filters." />
      </Section>
      <Section title="Small" note="size='sm' for inside a card, panel or table" layout="grid">
        <Card title="Recent activity">
          <EmptyState size="sm" icon={<Icon name="clock" />} title="Nothing yet" description="Changes to this project will show up here." />
        </Card>
        <Card title="Attachments">
          <EmptyState size="sm" icon={<Icon name="file" />} title="No files" action={<Button size="sm" variant="outline">Upload</Button>} />
        </Card>
      </Section>
      <Section title="In context" note="Inside a Table emptyState and a Card" layout="grid">
        <div className="col-span-full max-w-3xl">
          <Table
            aria-label="Invoices"
            columns={[
              { id: 'num', title: 'Invoice', accessor: (r) => String(r.id), isRowHeader: true },
              { id: 'client', title: 'Client', accessor: () => '' },
              { id: 'amount', title: 'Amount', accessor: () => '', align: 'end' },
            ]}
            rows={[] as { id: string }[]}
            emptyState={
              <EmptyState
                icon={<Icon name="file" size={40} />}
                title="No invoices this month"
                description="Invoices you send in December will show up here."
                action={<Button iconStart={<Icon name="add" />}>Create invoice</Button>}
              />
            }
          />
        </div>
        <Card title="Favorites">
          <EmptyState icon={<Icon name="star" size={32} />} title="No favorites" description="Star a file to pin it here." />
        </Card>
      </Section>
    </>
  );
}
