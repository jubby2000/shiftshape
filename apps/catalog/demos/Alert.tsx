'use client';
import { useState } from 'react';
import { Alert, Card, TextField, Button, toast, type Tone } from '@shiftshape/core';
import { Section } from './Section';

const tones: { tone: Tone; title: string; body: string }[] = [
  { tone: 'neutral', title: 'Scheduled maintenance', body: 'Sunday, Dec 13, 2:00–3:00 AM MST. Sync will pause.' },
  { tone: 'accent', title: 'New: shared inboxes', body: 'Route support@ to your whole team.' },
  { tone: 'positive', title: 'Domain verified', body: 'mail.harborlabs.com is ready to send.' },
  { tone: 'warning', title: 'Card expires soon', body: 'Visa ending 4242 expires 01/27.' },
  { tone: 'critical', title: 'Payment failed', body: 'We couldn’t charge $240.00 for your Team plan.' },
];

export default function AlertDemo() {
  const [shown, setShown] = useState(true);
  return (
    <>
      <Section title="Tones" layout="column">
        {tones.map((t) => (
          <div key={t.tone} className="w-full max-w-xl">
            <Alert tone={t.tone} title={t.title}>
              {t.body}
            </Alert>
          </div>
        ))}
      </Section>
      <Section title="Without a title" note="A one-line alert with only children" layout="column">
        <Alert tone="accent">Your progress syncs when you sign in.</Alert>
        <Alert tone="warning">2 of 12 tests are still failing.</Alert>
      </Section>
      <Section title="Title only" layout="block">
        <div className="max-w-xl">
          <Alert title="You’re offline. Showing cached data." />
        </div>
      </Section>
      <Section title="Action and dismiss" layout="column">
        <div className="w-full max-w-xl">
          <Alert tone="warning" title="Two-factor is off" action={{ label: 'Turn on', onPress: () => toast({ title: '2FA setup started' }) }}>
            Protect your account with an authenticator app.
          </Alert>
        </div>
        <div className="w-full max-w-xl">
          {shown ? (
            <Alert tone="accent" title="Welcome to Harbor" onDismiss={() => setShown(false)} action={{ label: 'Take the tour', onPress: () => {} }}>
              Import your contacts to get started.
            </Alert>
          ) : (
            <Button variant="ghost" onPress={() => setShown(true)}>Show dismissed alert</Button>
          )}
        </div>
      </Section>
      <Section title="In context" note="Billing settings with a payment-failed banner" layout="block">
        <div className="max-w-lg">
          <Card title="Billing" subtitle="Team plan · 8 seats">
            <div className="flex flex-col gap-4">
              <Alert tone="critical" title="Payment failed" action={{ label: 'Update card', onPress: () => {} }}>
                Your workspace will be downgraded on Dec 21 unless payment succeeds.
              </Alert>
              <TextField label="Billing email" type="email" defaultValue="finance@harborlabs.com" />
              <Button>Save</Button>
            </div>
          </Card>
        </div>
      </Section>
    </>
  );
}
