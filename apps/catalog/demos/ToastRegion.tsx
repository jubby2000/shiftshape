'use client';
import { Button, Icon, toast, type Tone } from '@shiftshape/core';
import { Section } from './Section';

const tones: { tone: Tone; title: string; description: string }[] = [
  { tone: 'neutral', title: 'Draft saved', description: 'Saved to “Proposals” a moment ago.' },
  { tone: 'accent', title: 'New comment', description: 'Fatima Khan replied on “Homepage v2”.' },
  { tone: 'positive', title: 'Payment received', description: '$1,240.00 from Bluebird Cafe.' },
  { tone: 'warning', title: 'Storage almost full', description: 'You’ve used 47.2 of 50 GB.' },
  { tone: 'critical', title: 'Upload failed', description: 'hero-video.mov exceeds the 2 GB limit.' },
];

export default function ToastRegionDemo() {
  return (
    <>
      <Section title="Tones" note="The page’s ToastRegion (in the shell) renders these">
        {tones.map((t) => (
          <Button key={t.tone} variant="outline" onPress={() => toast(t)}>
            {t.tone}
          </Button>
        ))}
      </Section>
      <Section title="Title only / with description">
        <Button variant="secondary" onPress={() => toast({ title: 'Link copied' })}>
          Title only
        </Button>
        <Button variant="secondary" onPress={() => toast({ title: 'Export ready', description: 'invoices-2026-11.csv (84 KB)' })}>
          With description
        </Button>
      </Section>
      <Section title="With action">
        <Button
          tone="critical"
          iconStart={<Icon name="trash" />}
          onPress={() =>
            toast({
              title: '3 conversations deleted',
              tone: 'neutral',
              action: { label: 'Undo', onPress: () => toast({ title: 'Restored 3 conversations', tone: 'positive' }) },
            })
          }
        >
          Delete 3 conversations
        </Button>
        <Button
          variant="outline"
          onPress={() =>
            toast({
              title: 'Connection lost',
              description: 'Changes will sync when you’re back online.',
              tone: 'warning',
              action: { label: 'Retry', onPress: () => toast({ title: 'Reconnected', tone: 'positive' }) },
            })
          }
        >
          Warning with action
        </Button>
      </Section>
      <Section title="Timeouts">
        <Button variant="ghost" onPress={() => toast({ title: 'Quick (2s)', timeout: 2000 })}>
          2 seconds
        </Button>
        <Button variant="ghost" onPress={() => toast({ title: 'Stays until dismissed', description: 'timeout: 0', timeout: 0 })}>
          Persistent
        </Button>
        <Button
          variant="ghost"
          onPress={() => {
            tones.forEach((t, i) => setTimeout(() => toast(t), i * 250));
          }}
        >
          Burst of 5 (max 3 visible)
        </Button>
      </Section>
      <Section title="In context" note="Saving a form">
        <Button
          iconStart={<Icon name="check" />}
          onPress={() => toast({ title: 'Profile updated', description: 'Your changes are live.', tone: 'positive', action: { label: 'View', onPress: () => {} } })}
        >
          Save profile
        </Button>
      </Section>
    </>
  );
}
