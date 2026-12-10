'use client';
import { Separator, Card, Avatar, Button, Link } from '@shiftshape/core';
import { Section } from './Section';

export default function SeparatorDemo() {
  return (
    <>
      <Section title="Horizontal" layout="block">
        <div className="flex max-w-md flex-col gap-3">
          <span>Above</span>
          <Separator />
          <span>Below</span>
        </div>
      </Section>
      <Section title="Inset" layout="block">
        <div className="flex max-w-md flex-col gap-3">
          <span>Wi-Fi</span>
          <Separator isInset />
          <span>Bluetooth</span>
          <Separator isInset />
          <span>Cellular</span>
        </div>
      </Section>
      <Section title="Vertical">
        <div className="flex h-6 items-center gap-3">
          <Link href="#">Privacy</Link>
          <Separator orientation="vertical" />
          <Link href="#">Terms</Link>
          <Separator orientation="vertical" />
          <Link href="#">Cookies</Link>
        </div>
      </Section>
      <Section title="In context" note="Order summary" layout="block">
        <div className="max-w-sm">
          <Card title="Order #48213" subtitle="Placed Dec 6, 2026" actions={<Button isFullWidth>Track package</Button>}>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <Avatar name="Trail Runner GTX" size="sm" />
                <span className="flex-1">Trail Runner GTX</span>
                <span>$159.00</span>
              </div>
              <div className="flex items-center gap-3">
                <Avatar name="Merino Socks" size="sm" />
                <span className="flex-1">Merino socks ×2</span>
                <span>$36.00</span>
              </div>
              <Separator />
              <div className="flex justify-between"><span>Shipping</span><span>$8.50</span></div>
              <div className="flex justify-between"><span>Tax</span><span>$11.30</span></div>
              <Separator />
              <div className="flex justify-between"><strong>Total</strong><strong>$214.80</strong></div>
            </div>
          </Card>
        </div>
      </Section>
    </>
  );
}
