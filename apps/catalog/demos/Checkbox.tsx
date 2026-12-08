'use client';
import { useState } from 'react';
import { Checkbox, Button, Card } from '@shapeshift/core';
import { Section } from './Section';

const tasks = ['Book flights to Lisbon', 'Renew passport', 'Send W-9 to Acme Corp', 'Cancel gym membership'];

export default function CheckboxDemo() {
  const [done, setDone] = useState<string[]>([tasks[1]]);
  const [agree, setAgree] = useState(false);
  const all = done.length === tasks.length;
  const some = done.length > 0 && !all;
  return (
    <>
      <Section title="States">
        <Checkbox>Unchecked</Checkbox>
        <Checkbox defaultSelected>Checked</Checkbox>
        <Checkbox isIndeterminate>Indeterminate</Checkbox>
      </Section>
      <Section title="Invalid">
        <Checkbox isInvalid>Accept terms</Checkbox>
        <Checkbox isInvalid defaultSelected>
          Invalid checked
        </Checkbox>
      </Section>
      <Section title="Disabled">
        <Checkbox isDisabled>Disabled</Checkbox>
        <Checkbox isDisabled defaultSelected>
          Disabled checked
        </Checkbox>
        <Checkbox isDisabled isIndeterminate>
          Disabled mixed
        </Checkbox>
      </Section>
      <Section title="No label">
        <Checkbox value="row-1" />
        <Checkbox value="row-2" defaultSelected />
      </Section>
      <Section title="In context" note="Select-all with indeterminate parent, and a consent gate" layout="block">
        <div className="grid max-w-3xl gap-6 md:grid-cols-2">
          <Card title="To do" subtitle={`${done.length} of ${tasks.length} done`}>
            <div className="flex flex-col gap-3">
              <Checkbox isSelected={all} isIndeterminate={some} onChange={(v) => setDone(v ? tasks : [])}>
                Select all
              </Checkbox>
              <div className="flex flex-col gap-2 pl-6">
                {tasks.map((t) => (
                  <Checkbox
                    key={t}
                    value={t}
                    isSelected={done.includes(t)}
                    onChange={(v) => setDone(v ? [...done, t] : done.filter((d) => d !== t))}
                  >
                    {t}
                  </Checkbox>
                ))}
              </div>
            </div>
          </Card>
          <Card title="Create account">
            <div className="flex flex-col gap-4">
              <Checkbox isSelected={agree} onChange={setAgree}>
                I agree to the Terms of Service and Privacy Policy
              </Checkbox>
              <Button isDisabled={!agree} isFullWidth>
                Create account
              </Button>
            </div>
          </Card>
        </div>
      </Section>
    </>
  );
}
