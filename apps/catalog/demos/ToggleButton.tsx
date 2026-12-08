'use client';
import { useState } from 'react';
import { ToggleButton, Icon, Toolbar, Separator } from '@shapeshift/core';
import { Section } from './Section';

export default function ToggleButtonDemo() {
  const [following, setFollowing] = useState(false);
  const [fmt, setFmt] = useState({ bold: true, italic: false, underline: false });
  return (
    <>
      <Section title="Default">
        <ToggleButton>Notify me</ToggleButton>
        <ToggleButton defaultSelected>Pinned</ToggleButton>
      </Section>
      <Section title="With icon">
        <ToggleButton icon={<Icon name="star" />}>Star</ToggleButton>
        <ToggleButton icon={<Icon name="heart" />} defaultSelected>
          Liked
        </ToggleButton>
        <ToggleButton icon={<Icon name="bell" />}>Watch</ToggleButton>
      </Section>
      <Section title="Controlled">
        <ToggleButton isSelected={following} onChange={setFollowing} icon={<Icon name={following ? 'check' : 'add'} />}>
          {following ? 'Following' : 'Follow'}
        </ToggleButton>
        <span className="opacity-70">{following ? 'You follow Marcus Lee' : 'Not following'}</span>
      </Section>
      <Section title="Disabled">
        <ToggleButton isDisabled>Off</ToggleButton>
        <ToggleButton isDisabled defaultSelected>
          On
        </ToggleButton>
      </Section>
      <Section title="In context" note="Text formatting toolbar">
        <Toolbar aria-label="Formatting">
          <ToggleButton icon={<Icon name="bold" />} isSelected={fmt.bold} onChange={(v) => setFmt({ ...fmt, bold: v })}>
            Bold
          </ToggleButton>
          <ToggleButton icon={<Icon name="italic" />} isSelected={fmt.italic} onChange={(v) => setFmt({ ...fmt, italic: v })}>
            Italic
          </ToggleButton>
          <ToggleButton icon={<Icon name="underline" />} isSelected={fmt.underline} onChange={(v) => setFmt({ ...fmt, underline: v })}>
            Underline
          </ToggleButton>
          <Separator orientation="vertical" />
          <ToggleButton icon={<Icon name="copy" />}>Track changes</ToggleButton>
        </Toolbar>
      </Section>
    </>
  );
}
