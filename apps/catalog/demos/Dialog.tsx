'use client';
import { useState } from 'react';
import { Dialog, Button, Icon, TextField, Select, Switch, toast } from '@shapeshift/core';
import { Section } from './Section';

const sizes = ['sm', 'md', 'lg', 'fullscreen'] as const;

export default function DialogDemo() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  return (
    <>
      <Section title="Basic">
        <Dialog
          trigger={<Button variant="outline">Open dialog</Button>}
          title="Turn on backups?"
          description="Daily snapshots of your workspace are kept for 30 days."
          primaryAction={{ label: 'Turn on', onPress: (close) => close() }}
          secondaryAction={{ label: 'Not now' }}
        />
        <Dialog
          trigger={<Button variant="outline">With icon</Button>}
          icon={<Icon name="info" />}
          title="Update available"
          description="Version 4.2 adds offline mode and faster sync."
          primaryAction={{ label: 'Restart now' }}
          secondaryAction={{ label: 'Later' }}
        />
      </Section>
      <Section title="Sizes">
        {sizes.map((s) => (
          <Dialog
            key={s}
            size={s}
            trigger={<Button variant="secondary">{s}</Button>}
            title={`Size: ${s}`}
            description="The dialog width follows the size prop."
            primaryAction={{ label: 'Done' }}
          >
            <p>Your workspace “Northwind Design” has 14 members and 2.3 GB of files.</p>
          </Dialog>
        ))}
      </Section>
      <Section title="Alert dialog" note="role='alertdialog': no outside click or Escape">
        <Dialog
          role="alertdialog"
          trigger={<Button tone="critical">Delete project…</Button>}
          icon={<Icon name="warning" />}
          title="Delete “Mobile App Redesign”?"
          description="This permanently deletes 128 files and 42 comments. This cannot be undone."
          primaryAction={{
            label: 'Delete project',
            tone: 'critical',
            onPress: (close) => {
              close();
              toast({ title: 'Project deleted', tone: 'critical' });
            },
          }}
          secondaryAction={{ label: 'Cancel' }}
        />
      </Section>
      <Section title="Controlled" note="isOpen + onOpenChange">
        <Button onPress={() => setOpen(true)}>Open from elsewhere</Button>
        <Dialog
          trigger={<Button variant="ghost">Trigger</Button>}
          isOpen={open}
          onOpenChange={setOpen}
          title="Session expiring"
          description="You’ll be signed out in 2 minutes due to inactivity."
          primaryAction={{ label: 'Stay signed in', onPress: (close) => close() }}
        />
      </Section>
      <Section title="In context" note="Delete confirmation and a create-workspace form">
        <Dialog
          trigger={<Button variant="ghost" tone="critical" iconStart={<Icon name="trash" />}>Remove member</Button>}
          role="alertdialog"
          title="Remove Jamal Wright?"
          description="Jamal will lose access to 6 projects. Files they own move to you."
          primaryAction={{ label: 'Remove', tone: 'critical', onPress: (close) => { close(); toast({ title: 'Jamal Wright removed' }); } }}
          secondaryAction={{ label: 'Cancel' }}
        />
        <Dialog
          trigger={<Button iconStart={<Icon name="add" />}>New workspace</Button>}
          title="Create workspace"
          description="Workspaces keep projects and members separate."
          size="md"
          primaryAction={{
            label: 'Create',
            onPress: (close) => {
              close();
              toast({ title: `Workspace “${name || 'Untitled'}” created`, tone: 'positive' });
            },
          }}
          secondaryAction={{ label: 'Cancel' }}
        >
          <div className="flex flex-col gap-4">
            <TextField label="Name" value={name} onChange={setName} placeholder="Acme Marketing" autoFocus />
            <TextField label="URL" prefix="acme.app/" defaultValue="marketing" />
            <Select
              label="Plan"
              defaultSelectedKey="team"
              items={[{ id: 'free', label: 'Free' }, { id: 'team', label: 'Team · $12/seat' }, { id: 'biz', label: 'Business · $24/seat' }]}
            />
            <Switch defaultSelected>Invite everyone at acme.com</Switch>
          </div>
        </Dialog>
      </Section>
    </>
  );
}
