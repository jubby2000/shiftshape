'use client';
import { useState } from 'react';
import { OtpField, Card, Button, Link, toast } from '@shapeshift/core';
import { Section } from './Section';

export default function OtpFieldDemo() {
  const [code, setCode] = useState('');
  const [bad, setBad] = useState('4821');
  return (
    <>
      <Section title="Six digits" layout="block">
        <OtpField label="Verification code" length={6} inputMode="numeric" value={code} onChange={setCode} description="Sent to +1 (415) •••-0192" />
      </Section>
      <Section title="Four digits" layout="block">
        <OtpField label="PIN" length={4} inputMode="numeric" />
      </Section>
      <Section title="Alphanumeric" layout="block">
        <OtpField label="Recovery code" length={8} inputMode="text" />
      </Section>
      <Section title="States" layout="column">
        <OtpField label="Invalid" length={4} value={bad} onChange={setBad} isInvalid errorMessage="That code has expired. Request a new one." />
        <OtpField label="Disabled" length={4} isDisabled value="" />
      </Section>
      <Section title="In context" note="Two-factor sign-in" layout="block">
        <div className="max-w-sm">
          <Card title="Check your email" subtitle="We sent a 6-digit code to sam.ortiz@acme.com">
            <div className="flex flex-col gap-4">
              <OtpField
                aria-label="Code"
                length={6}
                inputMode="numeric"
                value={code}
                onChange={setCode}
                onComplete={(v) => toast({ title: 'Signed in', description: `Code ${v} accepted`, tone: 'positive' })}
              />
              <Button isFullWidth isDisabled={code.length < 6}>
                Verify
              </Button>
              <Link onPress={() => toast({ title: 'New code sent' })}>Resend code</Link>
            </div>
          </Card>
        </div>
      </Section>
    </>
  );
}
