'use client';
import { useState } from 'react';
import { NumberField, Card, Button } from '@shiftshape/core';
import { Section } from './Section';

export default function NumberFieldDemo() {
  const [qty, setQty] = useState(2);
  const [age, setAge] = useState(15);
  const price = 34.5;
  return (
    <>
      <Section title="Basic" layout="grid">
        <NumberField label="Quantity" defaultValue={1} minValue={1} maxValue={99} />
        <NumberField label="Guests" defaultValue={4} description="Max 12 per booking" maxValue={12} minValue={1} />
        <NumberField aria-label="Seats" defaultValue={10} />
      </Section>
      <Section title="Formats" layout="grid">
        <NumberField label="Price" defaultValue={129.99} formatOptions={{ style: 'currency', currency: 'USD' }} />
        <NumberField label="Discount" defaultValue={0.15} step={0.05} minValue={0} maxValue={1} formatOptions={{ style: 'percent' }} />
        <NumberField label="Height" defaultValue={180} formatOptions={{ style: 'unit', unit: 'centimeter' }} step={1} />
        <NumberField label="Weight" defaultValue={2.5} step={0.1} formatOptions={{ style: 'unit', unit: 'kilogram', maximumFractionDigits: 1 }} />
      </Section>
      <Section title="States" layout="grid">
        <NumberField label="Age" value={age} onChange={setAge} isRequired isInvalid={age < 18} errorMessage="You must be 18 or older." />
        <NumberField label="Disabled" isDisabled defaultValue={3} />
        <NumberField label="Read-only" isReadOnly defaultValue={42} />
      </Section>
      <Section title="In context" note="Cart line item" layout="block">
        <div className="max-w-md">
          <Card
            title="Merino Wool Crew Sock"
            subtitle={`Charcoal · $${price.toFixed(2)} each`}
            actions={<Button>Checkout · ${(qty * price).toFixed(2)}</Button>}
          >
            <div className="max-w-[160px]">
              <NumberField label="Quantity" value={qty} onChange={setQty} minValue={1} maxValue={10} />
            </div>
          </Card>
        </div>
      </Section>
    </>
  );
}
