'use client';
import { useState } from 'react';
import { ColorPicker, Card, Button, TextField } from '@shiftshape/core';
import { Section } from './Section';

const brand = ['#0F62FE', '#24A148', '#F1C21B', '#DA1E28', '#8A3FFC', '#FF7EB6', '#161616'];

export default function ColorPickerDemo() {
  const [color, setColor] = useState('#8A3FFC');
  return (
    <>
      <Section title="Default">
        <ColorPicker label="Accent" defaultValue="#3B82F6" />
        <ColorPicker defaultValue="#10B981" />
      </Section>
      <Section title="With swatches">
        <ColorPicker label="Label color" swatches={brand} defaultValue="#24A148" />
      </Section>
      <Section title="Controlled" layout="column">
        <ColorPicker label="Highlight" value={color} onChange={setColor} swatches={brand} />
        <span className="font-mono opacity-70">value: {color}</span>
      </Section>
      <Section title="In context" note="Create a project label" layout="block">
        <div className="max-w-md">
          <Card title="New label" actions={<><Button variant="ghost">Cancel</Button><Button>Create label</Button></>}>
            <div className="flex flex-col gap-4">
              <TextField label="Name" defaultValue="Needs review" />
              <ColorPicker label="Color" value={color} onChange={setColor} swatches={brand} />
            </div>
          </Card>
        </div>
      </Section>
    </>
  );
}
