'use client';
import { useState } from 'react';
import { RadioGroup, Button, Card } from '@shapeshift/core';
import { Section } from './Section';

const plans = [
  { value: 'starter', label: 'Starter: $9 / month', description: '3 projects, 5 GB storage' },
  { value: 'pro', label: 'Pro: $29 / month', description: 'Unlimited projects, 100 GB' },
  { value: 'team', label: 'Team: $79 / month', description: 'SSO, audit log, 1 TB' },
  { value: 'enterprise', label: 'Enterprise', description: 'Contact sales', isDisabled: true },
];

export default function RadioGroupDemo() {
  const [plan, setPlan] = useState('pro');
  const [shipping, setShipping] = useState('');
  return (
    <>
      <Section title="Vertical with descriptions" layout="block">
        <RadioGroup label="Plan" options={plans} value={plan} onChange={setPlan} />
      </Section>
      <Section title="Horizontal" layout="block">
        <RadioGroup
          label="T-shirt size"
          orientation="horizontal"
          defaultValue="m"
          options={['xs', 's', 'm', 'l', 'xl'].map((s) => ({ value: s, label: s.toUpperCase() }))}
        />
      </Section>
      <Section title="Invalid / required" layout="block">
        <RadioGroup
          label="Shipping"
          isRequired
          isInvalid={!shipping}
          errorMessage="Choose a shipping method."
          options={[
            { value: 'std', label: 'Standard (5-7 days), free' },
            { value: 'exp', label: 'Express (2 days), $12.00' },
          ]}
          value={shipping}
          onChange={setShipping}
        />
      </Section>
      <Section title="Disabled / read-only" layout="block">
        <div className="flex flex-wrap gap-10">
          <RadioGroup label="Disabled" isDisabled defaultValue="a" options={[{ value: 'a', label: 'Monthly' }, { value: 'b', label: 'Yearly' }]} />
          <RadioGroup label="Read-only" isReadOnly defaultValue="b" options={[{ value: 'a', label: 'Monthly' }, { value: 'b', label: 'Yearly' }]} />
        </div>
      </Section>
      <Section title="In context" note="Checkout plan picker" layout="block">
        <div className="max-w-md">
          <Card
            title="Choose your plan"
            subtitle="You can change plans anytime."
            actions={<Button isFullWidth>Continue with {plans.find((p) => p.value === plan)?.label.split(':')[0]}</Button>}
          >
            <RadioGroup aria-label="Plan" options={plans} value={plan} onChange={setPlan} />
          </Card>
        </div>
      </Section>
    </>
  );
}
