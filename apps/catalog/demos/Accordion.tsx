'use client';
import { Accordion, Badge, Card, Switch, TextField, Link } from '@shiftshape/core';
import { Section } from './Section';

const faq = [
  { id: 'ship', title: 'How long does shipping take?', content: <p>Standard shipping takes 5–7 business days within the US. Express arrives in 2.</p> },
  { id: 'returns', title: 'What is your return policy?', content: <p>Return unworn items within 30 days for a full refund. Return labels are free.</p> },
  { id: 'intl', title: 'Do you ship internationally?', content: <p>Yes, to 42 countries. Duties are calculated at checkout.</p> },
  { id: 'wholesale', title: 'Wholesale orders (coming soon)', content: <p>Soon.</p>, isDisabled: true },
];

export default function AccordionDemo() {
  return (
    <>
      <Section title="Single expanded" layout="block">
        <div className="max-w-xl">
          <Accordion items={faq} />
        </div>
      </Section>
      <Section title="Rich titles" note="Titles can hold counts or a Badge; textValue keeps type-ahead working" layout="block">
        <div className="max-w-xl">
          <Accordion
            items={[
              { id: 'check', textValue: 'Review checklist', title: <>Review checklist <Badge tone="accent">3/12</Badge></>, content: 'Naming, error handling, tests.' },
              { id: 'db', textValue: 'Databases', title: <>Databases <Badge tone="critical" variant="subtle">-14</Badge></>, content: 'Indexes and query plans need another pass.' },
            ]}
          />
        </div>
      </Section>
      <Section title="Multiple + default expanded" layout="block">
        <div className="max-w-xl">
          <Accordion items={faq} allowsMultipleExpanded defaultExpandedKeys={['ship', 'returns']} />
        </div>
      </Section>
      <Section title="In context" note="Advanced settings panel" layout="block">
        <div className="max-w-lg">
          <Card title="Workspace settings">
            <Accordion
              allowsMultipleExpanded
              defaultExpandedKeys={['profile']}
              items={[
                {
                  id: 'profile',
                  title: 'Profile',
                  content: (
                    <div className="flex flex-col gap-3">
                      <TextField label="Workspace name" defaultValue="Lighthouse Studio" />
                      <TextField label="Support email" type="email" defaultValue="hello@lighthouse.studio" />
                    </div>
                  ),
                },
                {
                  id: 'security',
                  title: 'Security',
                  content: (
                    <div className="flex flex-col gap-3">
                      <Switch defaultSelected>Require two-factor authentication</Switch>
                      <Switch>Restrict sign-in to @lighthouse.studio</Switch>
                    </div>
                  ),
                },
                {
                  id: 'danger',
                  title: 'Danger zone',
                  content: <p>Transferring ownership or deleting the workspace is permanent. <Link href="#">Learn more</Link></p>,
                },
              ]}
            />
          </Card>
        </div>
      </Section>
    </>
  );
}
