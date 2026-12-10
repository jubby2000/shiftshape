'use client';
import { Avatar, Footer, Text } from '@shiftshape/core';
import { Section } from './Section';

export default function FooterDemo() {
  return (
    <>
      <Section title="Compact" note="For app screens" layout="block">
        <Footer legal="© 2026 Orbit, Inc." links={[{ label: 'Status' }, { label: 'Privacy' }, { label: 'Terms' }]} />
      </Section>
      <Section title="Full" note="For marketing and docs pages" layout="block">
        <Footer
          variant="full"
          logo={<Avatar name="Orbit" size="sm" shape="square" />}
          sections={[
            { title: 'Product', links: [{ label: 'Features' }, { label: 'Pricing' }, { label: 'Changelog' }] },
            { title: 'Company', links: [{ label: 'About' }, { label: 'Careers' }, { label: 'Blog' }] },
            { title: 'Resources', links: [{ label: 'Docs' }, { label: 'API' }, { label: 'Status' }] },
          ]}
          legal="© 2026 Orbit, Inc. All rights reserved."
          links={[{ label: 'Privacy' }, { label: 'Terms' }, { label: 'Cookies' }]}
        >
          <Text tone="muted">Project planning for small product teams.</Text>
        </Footer>
      </Section>
    </>
  );
}
