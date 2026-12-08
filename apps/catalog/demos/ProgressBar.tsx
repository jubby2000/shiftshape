'use client';
import { useEffect, useState } from 'react';
import { ProgressBar, Card, Button, List, Icon } from '@shapeshift/core';
import { Section } from './Section';

export default function ProgressBarDemo() {
  const [upload, setUpload] = useState(0);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setUpload((u) => (u >= 100 ? 100 : u + 4)), 150);
    return () => clearInterval(t);
  }, [running]);
  useEffect(() => {
    if (upload >= 100) setRunning(false);
  }, [upload]);
  return (
    <>
      <Section title="Determinate" layout="column">
        {[0, 25, 60, 100].map((v) => (
          <div key={v} className="w-full max-w-sm">
            <ProgressBar label={`${v}%`} value={v} />
          </div>
        ))}
      </Section>
      <Section title="Show value" layout="block">
        <div className="max-w-sm">
          <ProgressBar label="Profile completeness" value={72} showValue />
        </div>
      </Section>
      <Section title="Indeterminate" layout="column">
        <div className="w-full max-w-sm">
          <ProgressBar label="Connecting to server…" />
        </div>
        <div className="w-full max-w-sm">
          <ProgressBar aria-label="Loading" />
        </div>
      </Section>
      <Section title="In context" note="File upload card" layout="block">
        <div className="max-w-md">
          <Card
            title="Uploading 3 files"
            subtitle={upload >= 100 ? 'Complete' : running ? 'About 4 seconds left' : 'Paused'}
            actions={
              <Button variant="outline" onPress={() => (upload >= 100 ? (setUpload(0), setRunning(true)) : setRunning(!running))}>
                {upload >= 100 ? 'Upload again' : running ? 'Pause' : 'Start'}
              </Button>
            }
          >
            <div className="flex flex-col gap-4">
              <ProgressBar label="site-photos.zip" value={upload} showValue />
              <List
                aria-label="Files"
                items={[
                  { id: 1, title: 'contract-signed.pdf', subtitle: '240 KB · Done', leading: <Icon name="success" /> },
                  { id: 2, title: 'site-photos.zip', subtitle: '48 MB', leading: <Icon name="file" /> },
                  { id: 3, title: 'floorplan.dwg', subtitle: 'Waiting', leading: <Icon name="clock" /> },
                ]}
              />
            </div>
          </Card>
        </div>
      </Section>
    </>
  );
}
