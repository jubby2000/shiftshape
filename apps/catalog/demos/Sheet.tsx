'use client';
import { useState } from 'react';
import { Sheet, Button, List, Icon, CheckboxGroup, Slider, Separator } from '@shiftshape/core';
import { Section } from './Section';

export default function SheetDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Section title="Placements">
        <Sheet trigger={<Button variant="outline">Bottom</Button>} title="Share" placement="bottom" showHandle>
          <p>Share “Kyoto trip itinerary.pdf” with people or copy a link.</p>
        </Sheet>
        <Sheet trigger={<Button variant="outline">End</Button>} title="Details" placement="end">
          <p>Owner: Grace Liu · Modified Dec 4, 2026 · 2.1 MB</p>
        </Sheet>
        <Sheet trigger={<Button variant="outline">Start</Button>} title="Navigation" placement="start">
          <List aria-label="Pages" items={[{ id: 1, title: 'Home' }, { id: 2, title: 'Projects' }, { id: 3, title: 'Settings' }]} />
        </Sheet>
      </Section>
      <Section title="Non-modal" note="isModal={false}: no scrim or focus trap, so the page stays usable beside it. pushContent moves the page over instead of covering it. Escape closes it while it has focus.">
        <Sheet isModal={false} title="Study notes" trigger={<Button variant="outline">Open notes</Button>}>
          <List
            aria-label="Notes"
            items={[
              { id: 1, title: 'Hash maps', subtitle: 'O(1) average lookup' },
              { id: 2, title: 'Two pointers', subtitle: 'Sorted input, O(n)' },
              { id: 3, title: 'Sliding window', subtitle: 'Subarray sums' },
            ]}
          />
        </Sheet>
        <Sheet isModal={false} pushContent title="Study notes" trigger={<Button variant="outline">Open notes (push)</Button>}>
          <List
            aria-label="Notes"
            items={[
              { id: 1, title: 'Hash maps', subtitle: 'O(1) average lookup' },
              { id: 2, title: 'Two pointers', subtitle: 'Sorted input, O(n)' },
            ]}
          />
        </Sheet>
      </Section>
      <Section title="Detents" note="Bottom sheet snapping to 40% and 90%">
        <Sheet trigger={<Button variant="secondary">Detents 0.4 / 0.9</Button>} title="Nearby" placement="bottom" detents={[0.4, 0.9]} showHandle>
          <List
            aria-label="Places"
            items={[
              { id: 1, title: 'Blue Bottle Coffee', subtitle: '0.2 mi · Open until 6 PM', hasChevron: true },
              { id: 2, title: 'Tartine Bakery', subtitle: '0.5 mi · Open until 5 PM', hasChevron: true },
              { id: 3, title: 'Dolores Park', subtitle: '0.7 mi', hasChevron: true },
            ]}
          />
        </Sheet>
        <Sheet trigger={<Button variant="secondary">No handle</Button>} title="Without handle" placement="bottom">
          <p>A bottom sheet with no drag handle.</p>
        </Sheet>
      </Section>
      <Section title="Controlled">
        <Button onPress={() => setOpen(true)}>Open controlled sheet</Button>
        <Sheet trigger={<Button variant="ghost">Trigger</Button>} isOpen={open} onOpenChange={setOpen} title="Controlled">
          <div className="flex flex-col gap-3">
            <p>Closed from inside with a button.</p>
            <Button onPress={() => setOpen(false)}>Close</Button>
          </div>
        </Sheet>
      </Section>
      <Section title="In context" note="Share sheet and filter side sheet">
        <Sheet trigger={<Button iconStart={<Icon name="share" />}>Share</Button>} title="Share “Q4 Report.pdf”" placement="bottom" showHandle detents={[0.5]}>
          <List
            aria-label="Share options"
            items={[
              { id: 'copy', title: 'Copy link', leading: <Icon name="copy" /> },
              { id: 'mail', title: 'Email', leading: <Icon name="mail" /> },
              { id: 'dl', title: 'Save to Files', leading: <Icon name="download" /> },
            ]}
          />
        </Sheet>
        <Sheet trigger={<Button variant="outline" iconStart={<Icon name="filter" />}>Filters</Button>} title="Filters" placement="end">
          <div className="flex flex-col gap-6">
            <CheckboxGroup label="Brand" options={[{ value: 'patagonia', label: 'Patagonia' }, { value: 'arcteryx', label: 'Arc’teryx' }, { value: 'tnf', label: 'The North Face' }]} />
            <Separator />
            <Slider label="Price" defaultValue={[50, 300]} minValue={0} maxValue={500} showValue formatOptions={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }} />
            <Button isFullWidth>Show 86 results</Button>
          </div>
        </Sheet>
      </Section>
    </>
  );
}
