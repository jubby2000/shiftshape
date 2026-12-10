'use client';
import { useState } from 'react';
import { ProgressCircle, Button, Card } from '@shiftshape/core';
import { Section } from './Section';

const sizes = ['sm', 'md', 'lg'] as const;

export default function ProgressCircleDemo() {
  const [syncing, setSyncing] = useState(false);
  return (
    <>
      <Section title="Indeterminate sizes">
        {sizes.map((s) => (
          <ProgressCircle key={s} size={s} aria-label={`Loading ${s}`} />
        ))}
      </Section>
      <Section title="Determinate">
        {[10, 45, 80, 100].map((v) => (
          <ProgressCircle key={v} value={v} aria-label={`${v}% complete`} />
        ))}
      </Section>
      <Section title="Determinate sizes">
        {sizes.map((s) => (
          <ProgressCircle key={s} size={s} value={66} aria-label="66%" />
        ))}
      </Section>
      <Section title="In context" note="Inline sync status and a goal ring" layout="grid">
        <Card title="Google Drive" subtitle={syncing ? 'Syncing 214 files…' : 'Up to date'} actions={<Button variant="outline" onPress={() => setSyncing(!syncing)}>{syncing ? 'Stop' : 'Sync now'}</Button>}>
          <div className="flex items-center gap-3">
            {syncing && <ProgressCircle size="sm" aria-label="Syncing" />}
            <span>Last sync: today, 3:41 PM</span>
          </div>
        </Card>
        <Card title="Move goal" subtitle="420 of 600 kcal">
          <div className="flex items-center gap-4">
            <ProgressCircle size="lg" value={70} aria-label="Move goal 70%" />
            <span>70% · keep going</span>
          </div>
        </Card>
      </Section>
    </>
  );
}
