'use client';
import { useState } from 'react';
import { Link, Card, Checkbox, toast } from '@shiftshape/core';
import { Section } from './Section';

export default function LinkDemo() {
  const [count, setCount] = useState(0);
  return (
    <>
      <Section title="href">
        <Link href="#pricing">View pricing</Link>
        <Link href="#docs">Read the docs</Link>
      </Section>
      <Section title="External" note="isExternal opens a new tab and marks the link">
        <Link href="https://react-spectrum.adobe.com/react-aria/" isExternal>
          React Aria docs
        </Link>
        <Link href="https://github.com" isExternal>
          GitHub
        </Link>
      </Section>
      <Section title="onPress" layout="column">
        <Link onPress={() => setCount(count + 1)}>Pressed {count} times</Link>
      </Section>
      <Section title="Inline in text" layout="block">
        <p className="max-w-prose">
          By continuing you agree to our <Link href="#terms">Terms of Service</Link> and acknowledge the{' '}
          <Link href="#privacy">Privacy Policy</Link>. Questions? Email <Link href="mailto:support@harborlabs.com">support@harborlabs.com</Link>.
        </p>
      </Section>
      <Section title="In context" note="Sign-in card footer" layout="block">
        <div className="max-w-sm">
          <Card title="Welcome back" subtitle="Sign in to Harbor">
            <div className="flex flex-col gap-3">
              <Checkbox defaultSelected>
                I accept the <Link href="#terms">terms</Link>
              </Checkbox>
              <div className="flex justify-between gap-4">
                <Link onPress={() => toast({ title: 'Reset link sent to your email' })}>Forgot password?</Link>
                <Link href="https://status.harborlabs.com" isExternal>
                  System status
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </Section>
    </>
  );
}
