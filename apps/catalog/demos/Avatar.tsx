'use client';
import { Avatar, Card, Button, Badge } from '@shiftshape/core';
import { Section } from './Section';

const sizes = ['sm', 'md', 'lg', 'xl'] as const;
const photo = 'https://i.pravatar.cc/160?img=47';

export default function AvatarDemo() {
  return (
    <>
      <Section title="Sizes (initials)">
        {sizes.map((s) => (
          <Avatar key={s} size={s} name="Isabel Navarro" />
        ))}
      </Section>
      <Section title="Sizes (image)">
        {sizes.map((s) => (
          <Avatar key={s} size={s} name="Grace Liu" src={photo} />
        ))}
      </Section>
      <Section title="Shape" note="shape: circle (default) / square for teams and apps">
        <Avatar name="Isabel Navarro" size="lg" />
        <Avatar name="Northwind Traders" shape="square" size="lg" />
        <Avatar name="Acme Inc" shape="square" size="lg" status="online" />
        <Avatar name="Grace Liu" src={photo} shape="square" size="lg" />
      </Section>
      <Section title="Status">
        <Avatar name="Omar Aziz" status="online" size="lg" />
        <Avatar name="Freya Nilsson" status="away" size="lg" />
        <Avatar name="Kwame Mensah" status="busy" size="lg" />
        <Avatar name="Leah Cohen" status="offline" size="lg" />
        <Avatar name="Grace Liu" src={photo} status="online" size="lg" />
      </Section>
      <Section title="Name variety" note="Initials derive from the name">
        {['Sam', 'Ana María López', 'Zhang Wei', 'Jean-Luc Picard', 'Ölgerður Jóns'].map((n) => (
          <Avatar key={n} name={n} />
        ))}
      </Section>
      <Section title="In context" note="Profile header card" layout="block">
        <div className="max-w-md">
          <Card actions={<><Button variant="outline">Message</Button><Button>Follow</Button></>}>
            <div className="flex items-center gap-4">
              <Avatar name="Grace Liu" src={photo} size="xl" status="online" />
              <div className="flex flex-col gap-1">
                <strong>Grace Liu</strong>
                <span className="opacity-70">Principal Designer · Vancouver</span>
                <div><Badge tone="accent">Pro</Badge></div>
              </div>
            </div>
          </Card>
        </div>
      </Section>
    </>
  );
}
