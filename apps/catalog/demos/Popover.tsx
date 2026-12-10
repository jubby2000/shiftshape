'use client';
import { Popover, Button, IconButton, Icon, Avatar, Switch, Link, Separator } from '@shiftshape/core';
import { Section } from './Section';

const placements = ['top', 'bottom', 'start', 'end'] as const;

export default function PopoverDemo() {
  return (
    <>
      <Section title="Placements">
        {placements.map((p) => (
          <Popover key={p} placement={p} trigger={<Button variant="outline">{p}</Button>}>
            <p>Opens on the {p} side.</p>
          </Popover>
        ))}
      </Section>
      <Section title="Title and arrow">
        <Popover title="Keyboard shortcuts" trigger={<Button variant="secondary">With title</Button>}>
          <p>Press ⌘K anywhere to open the command palette.</p>
        </Popover>
        <Popover showArrow trigger={<Button variant="secondary">With arrow</Button>}>
          <p>Arrow points at the trigger.</p>
        </Popover>
        <Popover showArrow title="Storage" trigger={<IconButton variant="ghost" icon={<Icon name="info" />} aria-label="Storage info" />}>
          <p>You’ve used 18.4 GB of 50 GB.</p>
        </Popover>
      </Section>
      <Section title="In context" note="Account popover and a notification settings popover">
        <Popover placement="bottom" trigger={<Button variant="ghost" iconStart={<Avatar name="Olivia Bennett" size="sm" />}>Olivia</Button>}>
          <div className="flex min-w-[220px] flex-col gap-3">
            <div className="flex items-center gap-3">
              <Avatar name="Olivia Bennett" size="lg" status="online" />
              <div>
                <div>Olivia Bennett</div>
                <div className="opacity-70">olivia@harbor.studio</div>
              </div>
            </div>
            <Separator />
            <Link onPress={() => {}}>Account settings</Link>
            <Link onPress={() => {}}>Billing</Link>
            <Button variant="outline" isFullWidth>Sign out</Button>
          </div>
        </Popover>
        <Popover title="Notifications" showArrow trigger={<IconButton icon={<Icon name="bell" />} aria-label="Notification settings" />}>
          <div className="flex flex-col gap-3">
            <Switch defaultSelected>Desktop alerts</Switch>
            <Switch>Sound</Switch>
            <Switch defaultSelected>Email summaries</Switch>
          </div>
        </Popover>
      </Section>
    </>
  );
}
