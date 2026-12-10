'use client';
import { Card, Grid, Icon, Stat } from '@shiftshape/core';
import { Section } from './Section';

export default function StatDemo() {
  return (
    <>
      <Section title="Basic" layout="block">
        <Grid minColumnWidth="sm">
          <Stat label="Revenue" value="$48,210" delta={{ value: '12.4%', direction: 'up' }} description="vs. last month" />
          <Stat label="Active users" value="3,912" delta={{ value: '2.1%', direction: 'down' }} description="vs. last month" />
          <Stat label="Avg. response" value="1h 42m" delta={{ value: '18m', direction: 'down', tone: 'positive' }} description="faster is better" />
          <Stat label="Open tickets" value="27" delta={{ value: 'No change', direction: 'flat' }} />
        </Grid>
      </Section>
      <Section title="With icons" layout="block">
        <Grid minColumnWidth="sm">
          <Stat icon={<Icon name="mail" size={16} />} label="Applications sent" value="64" delta={{ value: '9 this week', direction: 'up' }} />
          <Stat icon={<Icon name="calendar" size={16} />} label="Interviews" value="7" />
          <Stat icon={<Icon name="star" size={16} />} label="Offers" value="2" delta={{ value: '1 new', direction: 'up', tone: 'accent' }} />
        </Grid>
      </Section>
      <Section title="Small" note="size='sm' for dense dashboards and sidebars" layout="block">
        <Grid minColumnWidth="xs">
          <Stat size="sm" label="Sent" value="64" delta={{ value: '9', direction: 'up' }} />
          <Stat size="sm" label="Replies" value="18" />
          <Stat size="sm" label="Interviews" value="7" delta={{ value: '1', direction: 'down' }} />
          <Stat size="sm" label="Offers" value="2" />
        </Grid>
      </Section>
      <Section title="Inside a card" note="variant='base' drops the tile, for stats inside another surface" layout="block">
        <div className="max-w-xl">
          <Card title="This quarter">
            <Grid columns={3}>
              <Stat variant="base" label="Signups" value="1,204" />
              <Stat variant="base" label="Churn" value="2.3%" delta={{ value: '0.4 pts', direction: 'down', tone: 'positive' }} />
              <Stat variant="base" label="MRR" value="$92k" delta={{ value: '6%', direction: 'up' }} />
            </Grid>
          </Card>
        </div>
      </Section>
    </>
  );
}
