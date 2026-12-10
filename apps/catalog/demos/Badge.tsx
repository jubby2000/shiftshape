'use client';
import { Badge, Icon, IconButton, Sidebar, type Tone } from '@shiftshape/core';
import { Section } from './Section';

const tones: Tone[] = ['neutral', 'accent', 'positive', 'warning', 'critical'];

export default function BadgeDemo() {
  return (
    <>
      <Section title="Tones (text)">
        {tones.map((t) => (
          <Badge key={t} tone={t}>
            {t}
          </Badge>
        ))}
      </Section>
      <Section title="Subtle" note="variant='subtle' is one step quieter than the theme's badge">
        {(['neutral', 'accent', 'positive', 'warning', 'critical'] as const).map((t) => (
          <Badge key={t} tone={t} variant="subtle">{t === 'positive' ? 'Easy' : t === 'warning' ? 'Medium' : t === 'critical' ? 'Hard' : t}</Badge>
        ))}
      </Section>
      <Section title="Numbers">
        {tones.map((t, i) => (
          <Badge key={t} tone={t}>
            {[1, 8, 24, 99, 3][i]}
          </Badge>
        ))}
      </Section>
      <Section title="Max" note="max 99 and max 9">
        <Badge tone="critical" max={99}>
          150
        </Badge>
        <Badge tone="accent" max={9}>
          12
        </Badge>
      </Section>
      <Section title="Dot" note="No children">
        {tones.map((t) => (
          <Badge key={t} tone={t} />
        ))}
      </Section>
      <Section title="In context" note="Next to icon buttons, statuses and nav items">
        <div className="flex items-center gap-1">
          <IconButton variant="ghost" icon={<Icon name="bell" />} aria-label="Notifications, 5 unread" />
          <Badge tone="critical">5</Badge>
        </div>
        <div className="flex items-center gap-2">
          <span>Deploy #812</span>
          <Badge tone="positive">Live</Badge>
        </div>
        <div className="flex items-center gap-2">
          <span>API</span>
          <Badge tone="warning">Degraded</Badge>
        </div>
        <div className="w-60">
          <Sidebar
            aria-label="Nav"
            defaultSelectedKey="inbox"
            sections={[{ items: [{ id: 'inbox', label: 'Inbox', icon: <Icon name="mail" />, badge: 128 }, { id: 'tasks', label: 'Tasks', icon: <Icon name="check" />, badge: 'new' }] }]}
          />
        </div>
      </Section>
    </>
  );
}
