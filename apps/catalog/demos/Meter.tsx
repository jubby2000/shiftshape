'use client';
import { Meter, Card, Button } from '@shiftshape/core';
import { Section } from './Section';

export default function MeterDemo() {
  return (
    <>
      <Section title="Basic" layout="column">
        <div className="w-full max-w-sm">
          <Meter label="Storage" value={34} showValue />
        </div>
        <div className="w-full max-w-sm">
          <Meter label="Battery" value={82} />
        </div>
      </Section>
      <Section title="Description and units" note="description adds help text; formatOptions sets a raw number or a unit" layout="grid">
        <Meter label="Storage" value={72} showValue description="18 of 25 GB used" />
        <Meter label="Practice this week" value={140} maxValue={300} showValue formatOptions={{ style: 'unit', unit: 'minute' }} description="Goal: 300 minutes" />
      </Section>
      <Section title="Thresholds" note="warning at 70, critical at 90" layout="column">
        {[45, 75, 95].map((v) => (
          <div key={v} className="w-full max-w-sm">
            <Meter label={`CPU ${v}%`} value={v} thresholds={{ warning: 70, critical: 90 }} showValue />
          </div>
        ))}
      </Section>
      <Section title="Custom range and format" layout="column">
        <div className="w-full max-w-sm">
          <Meter label="Disk" value={412} minValue={0} maxValue={512} showValue formatOptions={{ style: 'unit', unit: 'gigabyte' }} />
        </div>
        <div className="w-full max-w-sm">
          <Meter label="Monthly budget" value={1840} maxValue={2500} thresholds={{ warning: 2000, critical: 2400 }} showValue formatOptions={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }} />
        </div>
      </Section>
      <Section title="In context" note="Plan usage" layout="block">
        <div className="max-w-md">
          <Card title="Usage" subtitle="Pro plan · resets Jan 1" actions={<Button variant="outline">Upgrade plan</Button>}>
            <div className="flex flex-col gap-5">
              <Meter label="Seats" value={9} maxValue={10} thresholds={{ warning: 8, critical: 10 }} showValue formatOptions={{ maximumFractionDigits: 0 }} />
              <Meter label="Storage (GB)" value={38} maxValue={100} thresholds={{ warning: 80, critical: 95 }} showValue />
              <Meter label="API calls" value={96} thresholds={{ warning: 70, critical: 90 }} showValue />
            </div>
          </Card>
        </div>
      </Section>
    </>
  );
}
