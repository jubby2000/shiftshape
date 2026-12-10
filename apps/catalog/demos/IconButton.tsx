'use client';
import { useState } from 'react';
import { IconButton, Icon, NavBar } from '@shiftshape/core';
import { Section } from './Section';

const variants = ['primary', 'secondary', 'outline', 'ghost'] as const;
const sizes = ['sm', 'md', 'lg'] as const;

export default function IconButtonDemo() {
  const [fav, setFav] = useState(false);
  const [bold, setBold] = useState(true);
  return (
    <>
      <Section title="Variants">
        {variants.map((v) => (
          <IconButton key={v} variant={v} icon={<Icon name="edit" />} aria-label={`Edit (${v})`} />
        ))}
      </Section>
      <Section title="Sizes">
        {sizes.map((s) => (
          <IconButton key={s} size={s} variant="secondary" icon={<Icon name="settings" />} aria-label={`Settings ${s}`} />
        ))}
      </Section>
      <Section title="Toggle (selected)" note="isSelected + onChange">
        <IconButton icon={<Icon name="heart" />} aria-label="Favorite" isSelected={fav} onChange={setFav} />
        <IconButton variant="outline" icon={<Icon name="bold" />} aria-label="Bold" isSelected={bold} onChange={setBold} />
        <IconButton variant="secondary" icon={<Icon name="star" />} aria-label="Starred" isSelected />
        <IconButton variant="ghost" icon={<Icon name="star" />} aria-label="Not starred" isSelected={false} />
      </Section>
      <Section title="Disabled">
        {variants.map((v) => (
          <IconButton key={v} variant={v} isDisabled icon={<Icon name="trash" />} aria-label="Delete" />
        ))}
      </Section>
      <Section title="In context" note="App bar actions" layout="block">
        <div className="max-w-xl">
          <NavBar
            title="Q3 Board Deck.key"
            subtitle="Edited 4 minutes ago"
            leading={<IconButton variant="ghost" icon={<Icon name="chevronStart" />} aria-label="Back" />}
            actions={
              <>
                <IconButton variant="ghost" icon={<Icon name="heart" />} aria-label="Favorite" isSelected={fav} onChange={setFav} />
                <IconButton variant="ghost" icon={<Icon name="share" />} aria-label="Share" />
                <IconButton variant="ghost" icon={<Icon name="more" />} aria-label="More" />
              </>
            }
          />
        </div>
      </Section>
    </>
  );
}
