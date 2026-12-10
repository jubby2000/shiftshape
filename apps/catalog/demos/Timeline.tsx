'use client';
import { Card, Icon, Timeline } from '@shiftshape/core';
import { Section } from './Section';

export default function TimelineDemo() {
  return (
    <>
      <Section title="Basic" layout="block">
        <div className="max-w-md">
          <Timeline
            aria-label="Order history"
            items={[
              { id: 1, title: 'Delivered', description: 'Left at the front door.', time: 'Today, 9:41', tone: 'positive' },
              { id: 2, title: 'Out for delivery', time: 'Today, 7:02', tone: 'accent' },
              { id: 3, title: 'Arrived at local facility', description: 'Portland, OR', time: 'Yesterday' },
              { id: 4, title: 'Shipped', time: 'Dec 6' },
              { id: 5, title: 'Order placed', time: 'Dec 5' },
            ]}
          />
        </div>
      </Section>
      <Section title="With icons" layout="block">
        <div className="max-w-md">
          <Timeline
            aria-label="Application activity"
            items={[
              { id: 1, icon: <Icon name="star" />, title: 'Offer received', description: 'Senior Frontend Engineer at Northwind.', time: 'Dec 9', tone: 'positive' },
              { id: 2, icon: <Icon name="calendar" />, title: 'Final interview', time: 'Dec 4', tone: 'accent' },
              { id: 3, icon: <Icon name="mail" />, title: 'Follow-up sent', time: 'Nov 28' },
              { id: 4, icon: <Icon name="warning" />, title: 'No reply after 7 days', time: 'Nov 21', tone: 'warning' },
              { id: 5, icon: <Icon name="add" />, title: 'Applied', time: 'Nov 14' },
            ]}
          />
        </div>
      </Section>
      <Section title="Horizontal" note="orientation='horizontal' for a few milestones; it scrolls sideways when they do not fit" layout="block">
        <div className="flex max-w-3xl flex-col gap-8">
          <Timeline
            orientation="horizontal"
            aria-label="Shipment"
            items={[
              { id: 1, title: 'Ordered', time: 'Dec 5', tone: 'positive' },
              { id: 2, title: 'Shipped', time: 'Dec 6', tone: 'positive' },
              { id: 3, title: 'Out for delivery', time: 'Today, 7:02', tone: 'accent' },
              { id: 4, title: 'Delivered', time: 'Expected by 6 pm' },
            ]}
          />
          <Timeline
            orientation="horizontal"
            aria-label="Hiring stages"
            items={[
              { id: 1, icon: <Icon name="add" />, title: 'Applied', time: 'Nov 14' },
              { id: 2, icon: <Icon name="mail" />, title: 'Recruiter call', time: 'Nov 20' },
              { id: 3, icon: <Icon name="calendar" />, title: 'Onsite', time: 'Dec 4', tone: 'accent' },
              { id: 4, icon: <Icon name="star" />, title: 'Offer', time: 'Dec 9', tone: 'positive' },
            ]}
          />
        </div>
      </Section>
      <Section title="In context" note="Inside a Card" layout="block">
        <div className="max-w-md">
          <Card title="Activity">
            <Timeline
              aria-label="Project activity"
              items={[
                { id: 1, title: 'Ines merged “Billing v2”', time: '2h ago' },
                { id: 2, title: 'Build failed on main', description: 'Type error in invoices.ts', time: '3h ago', tone: 'critical' },
                { id: 3, title: 'Marcus opened 3 issues', time: 'Yesterday' },
              ]}
            />
          </Card>
        </div>
      </Section>
    </>
  );
}
