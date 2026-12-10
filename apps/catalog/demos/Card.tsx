'use client';
import { useState } from 'react';
import { Card, Button, IconButton, Icon, Badge, toast } from '@shiftshape/core';
import { Section } from './Section';

const variants = ['elevated', 'filled', 'outlined'] as const;

const products = [
  { name: 'Aeropress Go', price: 39.95, tag: 'Bestseller', img: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&h=400&fit=crop' },
  { name: 'Hario V60 Kettle', price: 64.0, tag: 'New', img: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&h=400&fit=crop' },
  { name: 'Ethiopia Yirgacheffe, 12 oz', price: 19.5, tag: 'Light roast', img: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=600&h=400&fit=crop' },
  { name: 'Baratza Encore Grinder', price: 149.0, tag: 'Low stock', img: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=600&h=400&fit=crop' },
];

const media = (src: string, alt: string) => <img src={src} alt={alt} className="block aspect-[3/2] w-full object-cover" />;

export default function CardDemo() {
  const [liked, setLiked] = useState<string[]>([]);
  return (
    <>
      <Section title="Variants" layout="grid">
        {variants.map((v) => (
          <Card key={v} variant={v} title={v[0].toUpperCase() + v.slice(1)} subtitle="Card variant">
            Quarterly revenue grew 14% to $2.4M.
          </Card>
        ))}
      </Section>
      <Section title="Anatomy" note="media, title, subtitle, body, actions" layout="grid">
        <Card
          media={media(products[0].img, 'Coffee')}
          title="Weekend in Porto"
          subtitle="Dec 18–20 · 2 travelers"
          actions={<><Button variant="ghost">Details</Button><Button>Book · $412</Button></>}
        >
          Riverside apartment in Ribeira with a balcony and port tasting included.
        </Card>
        <Card title="Title only" />
        <Card>Body only: no title, no actions.</Card>
      </Section>
      <Section title="Header action" note="headerAction puts one control at the end of the title row" layout="grid">
        <Card
          title="Monthly report"
          subtitle="Generated Dec 1"
          headerAction={<IconButton icon={<Icon name="more" />} aria-label="More actions" onPress={() => toast({ title: 'More' })} />}
        >
          Revenue, churn and new accounts for November.
        </Card>
        <Card title="Team" headerAction={<Button size="sm" variant="ghost">Invite</Button>}>
          Six members, two pending invites.
        </Card>
      </Section>
      <Section title="Pressable" note="onPress makes the whole card a button" layout="grid">
        {variants.map((v) => (
          <Card key={v} variant={v} title="Open “Design System”" subtitle="Updated 2 days ago" onPress={() => toast({ title: `Opened (${v})` })} />
        ))}
      </Section>
      <Section title="In context" note="Product grid" layout="grid">
        {products.map((p) => (
          <Card
            key={p.name}
            variant="outlined"
            media={media(p.img, p.name)}
            title={p.name}
            subtitle={p.price.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
            actions={
              <>
                <IconButton
                  variant="ghost"
                  icon={<Icon name="heart" />}
                  aria-label={`Save ${p.name}`}
                  isSelected={liked.includes(p.name)}
                  onChange={(v) => setLiked(v ? [...liked, p.name] : liked.filter((n) => n !== p.name))}
                />
                <Button size="sm" iconStart={<Icon name="add" />} onPress={() => toast({ title: 'Added to cart', description: p.name, tone: 'positive' })}>
                  Add to cart
                </Button>
              </>
            }
          >
            <Badge tone={p.tag === 'Low stock' ? 'warning' : p.tag === 'New' ? 'accent' : 'neutral'}>{p.tag}</Badge>
          </Card>
        ))}
      </Section>
    </>
  );
}
