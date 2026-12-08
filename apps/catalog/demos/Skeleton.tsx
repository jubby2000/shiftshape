'use client';
import { useState } from 'react';
import { Skeleton, Card, Avatar, Button, Switch } from '@shapeshift/core';
import { Section } from './Section';

export default function SkeletonDemo() {
  const [loading, setLoading] = useState(true);
  return (
    <>
      <Section title="Text" layout="grid">
        <Skeleton shape="text" />
        <Skeleton shape="text" lines={3} />
        <Skeleton shape="text" lines={5} width="80%" />
      </Section>
      <Section title="Rect">
        <Skeleton shape="rect" width={240} height={135} />
        <Skeleton shape="rect" width={120} height={40} />
      </Section>
      <Section title="Circle">
        <Skeleton shape="circle" width={24} height={24} />
        <Skeleton shape="circle" width={40} height={40} />
        <Skeleton shape="circle" width={64} height={64} />
      </Section>
      <Section title="In context" note="Profile card loading state" layout="column">
        <Switch isSelected={loading} onChange={setLoading}>
          Loading
        </Switch>
        <div className="w-full max-w-sm">
          {loading ? (
            <Card>
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <Skeleton shape="circle" width={48} height={48} />
                  <div className="flex-1">
                    <Skeleton shape="text" lines={2} />
                  </div>
                </div>
                <Skeleton shape="rect" height={140} />
                <Skeleton shape="text" lines={3} />
              </div>
            </Card>
          ) : (
            <Card
              title="Kenji Watanabe"
              subtitle="Staff Engineer · Tokyo"
              media={<div className="flex h-[140px] items-center justify-center"><Avatar name="Kenji Watanabe" size="xl" /></div>}
              actions={<Button>Message</Button>}
            >
              Works on the payments platform. Into film photography and trail running.
            </Card>
          )}
        </div>
      </Section>
    </>
  );
}
