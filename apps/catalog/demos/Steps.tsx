'use client';
import { useState } from 'react';
import { Steps, Button, TextField, Card, RadioGroup, type Key } from '@shiftshape/core';
import { Section } from './Section';

const checkout = [
  { id: 'cart', label: 'Cart', description: '3 items' },
  { id: 'shipping', label: 'Shipping', description: 'Address and method' },
  { id: 'payment', label: 'Payment', description: 'Card or PayPal' },
  { id: 'review', label: 'Review', description: 'Confirm order' },
];

export default function StepsDemo() {
  const [cur, setCur] = useState<Key>('shipping');
  const idx = checkout.findIndex((s) => s.id === cur);
  return (
    <>
      <Section title="Horizontal" layout="column">
        {['cart', 'payment', 'review'].map((k) => (
          <div key={k} className="w-full max-w-2xl">
            <Steps aria-label="Checkout progress" steps={checkout} currentKey={k} />
          </div>
        ))}
      </Section>
      <Section title="Vertical" layout="block">
        <Steps
          orientation="vertical"
          currentKey="verify"
          steps={[
            { id: 'account', label: 'Create account', description: 'leo.martin@proton.me' },
            { id: 'verify', label: 'Verify email', description: 'Check your inbox' },
            { id: 'team', label: 'Invite your team' },
            { id: 'done', label: 'Start building' },
          ]}
        />
      </Section>
      <Section title="Labels only" layout="block">
        <div className="max-w-xl">
          <Steps currentKey="2" steps={['Upload', 'Map columns', 'Import'].map((l, i) => ({ id: String(i + 1), label: l }))} />
        </div>
      </Section>
      <Section title="In context" note="Checkout wizard; completed steps are pressable" layout="block">
        <div className="max-w-2xl">
          <Card
            actions={
              <>
                <Button variant="ghost" isDisabled={idx === 0} onPress={() => setCur(checkout[idx - 1].id)}>Back</Button>
                <Button onPress={() => idx < checkout.length - 1 && setCur(checkout[idx + 1].id)}>
                  {idx === checkout.length - 1 ? 'Place order · $214.80' : 'Continue'}
                </Button>
              </>
            }
          >
            <div className="flex flex-col gap-6">
              <Steps steps={checkout} currentKey={cur} onStepPress={(k) => checkout.findIndex((s) => s.id === k) < idx && setCur(k)} />
              {cur === 'shipping' && (
                <div className="grid grid-cols-2 gap-4">
                  <TextField label="Full name" defaultValue="Noor Haddad" />
                  <TextField label="Phone" type="tel" defaultValue="(206) 555-0147" />
                  <div className="col-span-2"><TextField label="Address" defaultValue="88 Pine St, Seattle, WA 98101" /></div>
                </div>
              )}
              {cur === 'payment' && (
                <RadioGroup label="Pay with" defaultValue="card" options={[{ value: 'card', label: 'Visa ending 4242' }, { value: 'paypal', label: 'PayPal' }]} />
              )}
              {cur === 'cart' && <p>Trail Runner GTX ×1 · Merino socks ×2 · Water bottle ×1</p>}
              {cur === 'review' && <p>Shipping to 88 Pine St via UPS Ground. Total $214.80.</p>}
            </div>
          </Card>
        </div>
      </Section>
    </>
  );
}
