'use client';
import { useState, type Key as ReactKey } from 'react';
import { TagGroup, Icon, Card, type Selection } from '@shiftshape/core';
import { Section } from './Section';

const cuisines = [
  { id: 'thai', label: 'Thai' },
  { id: 'italian', label: 'Italian' },
  { id: 'mexican', label: 'Mexican' },
  { id: 'japanese', label: 'Japanese' },
  { id: 'ethiopian', label: 'Ethiopian' },
];

const restaurants = [
  { name: 'Kin Khao', cuisine: 'thai', price: '$$' },
  { name: 'Flour + Water', cuisine: 'italian', price: '$$$' },
  { name: 'La Taqueria', cuisine: 'mexican', price: '$' },
  { name: 'Rintaro', cuisine: 'japanese', price: '$$$' },
  { name: 'Café Colucci', cuisine: 'ethiopian', price: '$$' },
];

export default function TagGroupDemo() {
  const [tags, setTags] = useState([
    { id: 'react', label: 'react' },
    { id: 'typescript', label: 'typescript' },
    { id: 'design-systems', label: 'design-systems' },
    { id: 'a11y', label: 'a11y' },
  ]);
  const [filter, setFilter] = useState<Selection>(new Set(['thai', 'japanese']));
  const remove = (keys: Set<ReactKey>) => setTags(tags.filter((t) => !keys.has(t.id)));
  const shown = restaurants.filter((r) => filter === 'all' || filter.size === 0 || filter.has(r.cuisine));
  return (
    <>
      <Section title="Static" layout="block">
        <TagGroup label="Skills" items={[{ id: 1, label: 'Figma' }, { id: 2, label: 'Prototyping' }, { id: 3, label: 'User research' }]} />
      </Section>
      <Section title="Keep one selected" note="disallowEmptySelection: pressing the only selected tag does nothing">
        <TagGroup
          label="Difficulty"
          selectionMode="single"
          disallowEmptySelection
          defaultSelectedKeys={['medium']}
          items={[
            { id: 'easy', label: 'Easy' },
            { id: 'medium', label: 'Medium' },
            { id: 'hard', label: 'Hard' },
          ]}
        />
      </Section>
      <Section title="With icons" layout="block">
        <TagGroup
          label="Attachments"
          items={[
            { id: 'a', label: 'brief.pdf', icon: <Icon name="file" /> },
            { id: 'b', label: 'Assets', icon: <Icon name="folder" /> },
            { id: 'c', label: 'Starred', icon: <Icon name="star" /> },
          ]}
        />
      </Section>
      <Section title="Single selection" layout="block">
        <TagGroup label="Size" selectionMode="single" defaultSelectedKeys={['m']} items={['XS', 'S', 'M', 'L', 'XL'].map((s) => ({ id: s.toLowerCase(), label: s }))} />
      </Section>
      <Section title="Removable" layout="block">
        <TagGroup label="Topics" items={tags} onRemove={remove} />
      </Section>
      <Section title="In context" note="Filter chips over a result list" layout="block">
        <div className="flex max-w-xl flex-col gap-4">
          <TagGroup label="Cuisine" selectionMode="multiple" selectedKeys={filter} onSelectionChange={setFilter} items={cuisines} />
          <div className="grid grid-cols-2 gap-3">
            {shown.map((r) => (
              <Card key={r.name} variant="outlined" title={r.name} subtitle={`${cuisines.find((c) => c.id === r.cuisine)?.label} · ${r.price}`} />
            ))}
          </div>
        </div>
      </Section>
    </>
  );
}
