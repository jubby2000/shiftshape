'use client';
import type { ReactNode } from 'react';
import { Alert, Box, Column, Container, Skeleton, type Tone } from '@shiftshape/core';
import { seedMembers, type Member, type ProjectStatus } from './data';

export type Screen = 'dashboard' | 'projects' | 'calendar' | 'settings';

/** What every screen gets from the app shell. */
export interface ScreenProps {
  narrow: boolean;
  openProject: (id: string) => void;
  go: (s: Screen) => void;
  /** A one-shot request from the command palette, e.g. 'schedule'. */
  intent: string | null;
  clearIntent: () => void;
}

export const memberName = (id: string, list: Member[] = seedMembers) => list.find((m) => m.id === id)?.name ?? 'Unknown';

export const statusTone: Record<ProjectStatus, Tone> = {
  Active: 'accent',
  Planning: 'neutral',
  'On hold': 'warning',
  Done: 'positive',
  Archived: 'neutral',
};

/** A failed query: an Alert with a Retry action. */
export function ErrorAlert({ error, onRetry, title = 'Could not load this section' }: { error: Error; onRetry: () => void; title?: string }) {
  return (
    <Alert tone="critical" title={title} action={{ label: 'Retry', onPress: onRetry }}>
      {error.message}
    </Alert>
  );
}

/** Scrolling page body with a centered content column. */
export function Page({ children, size = 'xl' }: { children: ReactNode; size?: 'md' | 'lg' | 'xl' }) {
  return (
    <Box overflow="auto" grow height="full">
      <Container size={size} paddingY="lg">
        <Column gap="lg">{children}</Column>
      </Container>
    </Box>
  );
}

/** Placeholder rows while a list loads. */
export function SkeletonRows({ rows = 4 }: { rows?: number }) {
  return (
    <Column gap="md">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} shape="rect" height={44} />
      ))}
    </Column>
  );
}
