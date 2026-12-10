'use client';
import { useState } from 'react';
import { Slider, Icon, Card } from '@shiftshape/core';
import { Section } from './Section';

export default function SliderDemo() {
  const [volume, setVolume] = useState<number | number[]>(60);
  const [price, setPrice] = useState<number | number[]>([40, 220]);
  return (
    <>
      <Section title="Single" layout="block">
        <div className="flex max-w-sm flex-col gap-8">
          <Slider label="Opacity" defaultValue={75} showValue formatOptions={{ style: 'percent' }} minValue={0} maxValue={1} step={0.01} />
          <Slider aria-label="Progress" defaultValue={30} />
        </div>
      </Section>
      <Section title="Units" note="formatOptions puts the unit in the value, so the label stays plain" layout="grid">
        <Slider label="Time limit" defaultValue={45} minValue={15} maxValue={90} step={5} showValue formatOptions={{ style: 'unit', unit: 'minute' }} />
      </Section>
      <Section title="Range" layout="block">
        <div className="max-w-sm">
          <Slider
            label="Price"
            value={price}
            onChange={setPrice}
            minValue={0}
            maxValue={500}
            step={10}
            showValue
            formatOptions={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
          />
        </div>
      </Section>
      <Section title="Ticks (stepped)" layout="block">
        <div className="max-w-sm">
          <Slider label="Rating" defaultValue={3} minValue={1} maxValue={5} step={1} showTicks showValue />
        </div>
      </Section>
      <Section title="With end icons" layout="block">
        <div className="max-w-sm">
          <Slider aria-label="Volume" value={volume} onChange={setVolume} iconStart={<Icon name="bell" />} iconEnd={<Icon name="bell" size={24} />} />
        </div>
      </Section>
      <Section title="Vertical">
        <div className="h-48">
          <Slider aria-label="Bass" orientation="vertical" defaultValue={40} />
        </div>
        <div className="h-48">
          <Slider aria-label="Treble" orientation="vertical" defaultValue={70} />
        </div>
      </Section>
      <Section title="Disabled" layout="block">
        <div className="max-w-sm">
          <Slider label="Brightness" defaultValue={50} isDisabled showValue />
        </div>
      </Section>
      <Section title="In context" note="Product filter card" layout="block">
        <div className="max-w-sm">
          <Card title="Filters" subtitle="1,248 results">
            <div className="flex flex-col gap-6">
              <Slider
                label="Price"
                value={price}
                onChange={setPrice}
                minValue={0}
                maxValue={500}
                step={10}
                showValue
                formatOptions={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
              />
              <Slider label="Minimum rating" defaultValue={4} minValue={1} maxValue={5} step={1} showTicks showValue />
            </div>
          </Card>
        </div>
      </Section>
    </>
  );
}
