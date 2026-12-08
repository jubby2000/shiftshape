'use client';
import { AvatarGroup, Card, Button, ProgressBar } from '@shapeshift/core';
import { Section } from './Section';

const team = [
  { name: 'Ava Thompson', src: 'https://i.pravatar.cc/120?img=5' },
  { name: 'Noah Kim', src: 'https://i.pravatar.cc/120?img=12' },
  { name: 'Zara Ahmed' },
  { name: 'Luis Romero', src: 'https://i.pravatar.cc/120?img=33' },
  { name: 'Ivy Chen' },
  { name: 'Marcus Lee', src: 'https://i.pravatar.cc/120?img=60' },
  { name: 'Hana Sato' },
  { name: 'Pedro Alves' },
];

export default function AvatarGroupDemo() {
  return (
    <>
      <Section title="Sizes" layout="column">
        {(['sm', 'md', 'lg'] as const).map((s) => (
          <AvatarGroup key={s} size={s} people={team.slice(0, 4)} />
        ))}
      </Section>
      <Section title="Square" note="shape=square" layout="column">
        <AvatarGroup shape="square" people={team.slice(0, 5)} max={4} />
      </Section>
      <Section title="Max with overflow" note="max 3 / 5 of 8 people" layout="column">
        <AvatarGroup people={team} max={3} />
        <AvatarGroup people={team} max={5} />
      </Section>
      <Section title="Two people / initials only" layout="column">
        <AvatarGroup people={team.slice(0, 2)} />
        <AvatarGroup people={[{ name: 'Zara Ahmed' }, { name: 'Ivy Chen' }, { name: 'Hana Sato' }]} />
      </Section>
      <Section title="In context" note="Project cards" layout="grid">
        <Card title="Website relaunch" subtitle="Due Jan 15" actions={<Button variant="ghost">Open</Button>}>
          <div className="flex flex-col gap-3">
            <ProgressBar label="Progress" value={64} showValue />
            <AvatarGroup people={team} max={4} size="sm" />
          </div>
        </Card>
        <Card title="Mobile onboarding" subtitle="Due Feb 2" actions={<Button variant="ghost">Open</Button>}>
          <div className="flex flex-col gap-3">
            <ProgressBar label="Progress" value={22} showValue />
            <AvatarGroup people={team.slice(2, 5)} size="sm" />
          </div>
        </Card>
      </Section>
    </>
  );
}
