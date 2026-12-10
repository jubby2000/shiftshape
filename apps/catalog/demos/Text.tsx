'use client';
import { useEffect, useState } from 'react';
import { Text, Column, Row, Box } from '@shiftshape/core';
import { Section } from './Section';

const tones = ['default', 'muted', 'subtle', 'accent', 'positive', 'warning', 'critical'] as const;

export default function TextDemo() {
  return (
    <>
      <Section title="Variants × sizes" layout="block">
        <Column gap="md">
          {(['body', 'label', 'caption', 'code'] as const).map((v) => (
            <Row key={v} gap="lg" align="baseline" wrap>
              {(['sm', 'md', 'lg'] as const).map((s) => (
                <Text key={s} variant={v} size={s}>
                  {v} {s} · Quarterly revenue
                </Text>
              ))}
            </Row>
          ))}
        </Column>
      </Section>
      <Section title="Tabular numbers and line breaks" note="numeric='tabular' stops a ticking clock from jittering; whiteSpace='pre-wrap' keeps line breaks" layout="block">
        <Clock />
        <div className="mt-4 max-w-md">
          <Text as="p" whiteSpace="pre-wrap">{'Line one of a pasted answer.\nLine two, indented:\n    four spaces kept.'}</Text>
        </div>
      </Section>
      <Section title="Weights" layout="row">
        <Text weight="regular">Regular</Text>
        <Text weight="medium">Medium</Text>
        <Text weight="bold">Bold</Text>
      </Section>
      <Section title="Tones" layout="row">
        {tones.map((t) => (
          <Text key={t} tone={t}>{t}</Text>
        ))}
      </Section>
      <Section title="Truncate" note="truncate (one line) and truncate={2}" layout="block">
        <Column gap="sm">
          <Box className="w-72">
            <Text truncate>Re: Contract renewal for Northwind Traders, revised terms attached for legal review</Text>
          </Box>
          <Box className="w-72">
            <Text truncate={2}>
              The new onboarding flow cut time-to-first-project from 11 minutes to 4. Most of the gain came from
              skipping the workspace step for single-person teams and importing settings from the invite.
            </Text>
          </Box>
        </Column>
      </Section>
      <Section title="Paragraph" layout="block">
        <Box className="max-w-prose">
          <Text as="p">
            Shiftshape components take the theme&apos;s type scale, so this paragraph uses Material&apos;s body-large,
            Apple&apos;s 17-point body with its tracking, or Brutal&apos;s Space Grotesk, with no app CSS.
          </Text>
        </Box>
      </Section>
    </>
  );
}

function Clock() {
  const [t, setT] = useState(2699);
  useEffect(() => {
    const id = setInterval(() => setT((x) => (x > 0 ? x - 1 : 2699)), 1000);
    return () => clearInterval(id);
  }, []);
  const mm = String(Math.floor(t / 60)).padStart(2, '0');
  const ss = String(t % 60).padStart(2, '0');
  return (
    <Row>
      <Text size="lg" weight="medium">{`${mm}:${ss}`}</Text>
      <Text size="lg" weight="medium" numeric="tabular">{`${mm}:${ss}`}</Text>
    </Row>
  );
}
