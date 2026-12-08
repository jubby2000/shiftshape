'use client';
import {
  Avatar, AvatarGroup, Badge, Button, Card, Column, Grid, Heading, Icon, List, Meter, ProgressBar, ProgressCircle, Row, Separator, Skeleton, Spacer, Text,
} from '@shapeshift/core';
import { getMetrics, listActivity, listProjects } from '../api';
import { seedMembers } from '../data';
import { useQuery } from '../hooks';
import { ErrorAlert, Page, type ScreenProps } from '../shared';

const trendTone = (n: number, upIsGood = true) => (n === 0 ? 'neutral' : (n > 0) === upIsGood ? 'positive' : 'warning');
const trendText = (n: number) => (n === 0 ? 'No change' : `${n > 0 ? '▲' : '▼'} ${Math.abs(n)}%`);
const percent = { maximumFractionDigits: 0, style: 'unit', unit: 'percent' } as const;

export default function Dashboard({ narrow, openProject, go }: ScreenProps) {
  const metrics = useQuery('metrics', getMetrics);
  const projects = useQuery('projects-dash', listProjects);
  const activity = useQuery('activity', listActivity);
  const m = metrics.data;
  const busy = metrics.isFetching || projects.isFetching || activity.isFetching;
  const active = projects.data?.filter((p) => p.status === 'Active').sort((a, b) => b.progress - a.progress);

  const kpis = m && [
    { title: 'Open tasks', value: String(m.openTasks.value), trend: m.openTasks.trend, upIsGood: false, note: 'vs last week' },
    { title: 'Active projects', value: String(m.activeProjects.value), trend: m.activeProjects.trend, upIsGood: true, note: 'vs last month' },
    { title: 'Velocity', value: `${m.velocity.value} pts`, trend: m.velocity.trend, upIsGood: true, note: 'per sprint' },
    { title: 'On-time delivery', value: `${m.onTime.value}%`, trend: m.onTime.trend, upIsGood: true, note: 'last 30 days' },
  ];

  const refetchAll = () => {
    metrics.refetch();
    projects.refetch();
    activity.refetch();
  };

  return (
    <Page>
      <Row gap="sm" wrap>
        <Column gap="3xs" grow>
          <Heading level={1} size="lg">Good morning, Jacob</Heading>
          <Text tone="muted">Tuesday, December 8, 2026 · Orbit team</Text>
        </Column>
        {busy && <ProgressCircle size="sm" aria-label="Refreshing dashboard" />}
        <Button variant="outline" iconStart={<Icon name="clock" />} isDisabled={busy} onPress={refetchAll}>
          Refresh
        </Button>
      </Row>

      {metrics.error && <ErrorAlert error={metrics.error} onRetry={metrics.refetch} title="Could not load metrics" />}
      <Grid minColumnWidth="sm" gap="md" stretch>
        {(kpis ?? [0, 1, 2, 3].map((i) => ({ title: '', value: '', trend: 0, upIsGood: true, note: '', i }))).map((k, i) =>
          kpis ? (
            <Card key={k.title} title={k.title}>
              <Column gap="xs">
                <Heading level={3} size="xl">{k.value}</Heading>
                <Row gap="xs">
                  <Badge tone={trendTone(k.trend, k.upIsGood)}>{trendText(k.trend)}</Badge>
                  <Text variant="caption" tone="muted">{k.note}</Text>
                </Row>
              </Column>
            </Card>
          ) : (
            <Card key={i} title={metrics.error ? '—' : 'Loading'}>
              <Column gap="xs">
                <Skeleton shape="rect" width={96} height={36} />
                <Skeleton shape="text" lines={1} width="60%" />
              </Column>
            </Card>
          ),
        )}
      </Grid>

      <Grid minColumnWidth="lg" gap="md" align="start" stretch>
        <Card title="Active projects" subtitle="Progress toward each due date">
          {projects.error ? (
            <ErrorAlert error={projects.error} onRetry={projects.refetch} title="Could not load projects" />
          ) : active ? (
            <Column gap="md">
              {active.slice(0, 6).map((p) => (
                <Column key={p.id} gap="3xs">
                  <Row gap="xs">
                    <Button variant="ghost" size="sm" onPress={() => openProject(p.id)}>{p.name}</Button>
                    <Spacer />
                    <Text variant="caption" tone="muted">Due {p.due.slice(5).replace('-', '/')}</Text>
                  </Row>
                  <ProgressBar aria-label={`${p.name} progress`} value={p.progress} showValue />
                </Column>
              ))}
              <Row>
                <Button variant="ghost" size="sm" iconEnd={<Icon name="chevronEnd" />} onPress={() => go('projects')}>All projects</Button>
              </Row>
            </Column>
          ) : (
            <Column gap="md">
              <Skeleton shape="text" lines={2} />
              <Skeleton shape="text" lines={2} />
              <Skeleton shape="text" lines={2} />
            </Column>
          )}
        </Card>

        <Card title="Usage" subtitle="Team plan · renews Jan 3, 2027">
          {m ? (
            <Column gap="md">
              <Meter label={`Storage · ${m.storage.used} of ${m.storage.total} GB`} value={(m.storage.used / m.storage.total) * 100} thresholds={{ warning: 70, critical: 90 }} showValue formatOptions={percent} />
              <Meter label={`Seats · ${m.seats.used} of ${m.seats.total}`} value={(m.seats.used / m.seats.total) * 100} thresholds={{ warning: 70, critical: 90 }} showValue formatOptions={percent} />
              <Meter label={`API calls · ${m.api.used}M of ${m.api.total}M`} value={(m.api.used / m.api.total) * 100} thresholds={{ warning: 70, critical: 90 }} showValue formatOptions={percent} />
              <Separator />
              <Column gap="xs">
                <Text variant="label" weight="bold">On call this week</Text>
                <Row gap="sm">
                  <AvatarGroup people={m.onCall.map((p) => ({ name: p.name }))} max={4} />
                  <Text tone="muted" size="sm">{m.onCall.map((p) => p.name.split(' ')[0]).join(', ')}</Text>
                </Row>
              </Column>
            </Column>
          ) : (
            <Column gap="md">
              <Skeleton shape="text" lines={2} />
              <Skeleton shape="text" lines={2} />
              <Skeleton shape="text" lines={2} />
              <Row gap="xs">
                <Skeleton shape="circle" width={32} height={32} />
                <Skeleton shape="circle" width={32} height={32} />
                <Skeleton shape="circle" width={32} height={32} />
              </Row>
            </Column>
          )}
        </Card>
      </Grid>

      <Card title="Recent activity" subtitle={narrow ? undefined : 'Across all projects'}>
        {activity.error ? (
          <ErrorAlert error={activity.error} onRetry={activity.refetch} title="Could not load activity" />
        ) : activity.data ? (
          <List
            aria-label="Recent activity"
            items={activity.data.map((a) => {
              const who = seedMembers.find((x) => x.id === a.memberId);
              return {
                id: a.id,
                title: `${who?.name ?? 'Someone'} ${a.text} ${a.target}`,
                leading: <Avatar name={who?.name ?? '?'} size="sm" status={who?.status} />,
                trailing: <Text variant="caption" tone="muted">{a.when}</Text>,
              };
            })}
          />
        ) : (
          <Column gap="sm">
            <Skeleton shape="rect" height={40} />
            <Skeleton shape="rect" height={40} />
            <Skeleton shape="rect" height={40} />
          </Column>
        )}
      </Card>
    </Page>
  );
}

