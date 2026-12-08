'use client';
import { Fab, Icon, List, toast } from '@shapeshift/core';
import { Section } from './Section';

const sizes = ['sm', 'md', 'lg'] as const;

export default function FabDemo() {
  return (
    <>
      <Section title="Sizes">
        {sizes.map((s) => (
          <Fab key={s} size={s} icon={<Icon name="add" />} aria-label={`Create (${s})`} />
        ))}
      </Section>
      <Section title="Extended" note="label set">
        <Fab icon={<Icon name="edit" />} label="Compose" />
        <Fab icon={<Icon name="add" />} label="New event" size="lg" />
        <Fab icon={<Icon name="download" />} label="Import" size="sm" />
      </Section>
      <Section title="Other icons">
        <Fab icon={<Icon name="share" />} aria-label="Share" />
        <Fab icon={<Icon name="mail" />} aria-label="New message" />
        <Fab icon={<Icon name="search" />} aria-label="Search" />
      </Section>
      <Section title="In context" note="Floating over a mail list" layout="block">
        <div className="relative max-w-md pb-20">
          <List
            aria-label="Inbox"
            items={[
              { id: 1, title: 'Hannah Okafor', subtitle: 'Re: Venue contract for March offsite' },
              { id: 2, title: 'Stripe', subtitle: 'Your payout of $4,812.20 is on the way' },
              { id: 3, title: 'Diego Alvarez', subtitle: 'Design review notes, v3' },
              { id: 4, title: 'GitHub', subtitle: '[shapeshift] PR #214 approved' },
            ]}
          />
          <div className="absolute bottom-2 right-2">
            <Fab icon={<Icon name="edit" />} label="Compose" onPress={() => toast({ title: 'New draft created' })} />
          </div>
        </div>
      </Section>
    </>
  );
}
