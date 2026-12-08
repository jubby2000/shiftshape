'use client';
/**
 * Shared field parts for the text-input and pickers groups. Mirrors v9 Field (react-field): label on
 * top, control, validation message (12px error icon + caption1, colorPaletteRedForeground1), hint.
 * Class names reuse the .fluent-field* rules in selection.css.
 */
import type { ReactNode } from 'react';
import { FieldError, Label, Text } from 'react-aria-components';

export const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(' ');

export function Lab({ text, required }: { text?: string; required?: boolean }) {
  return text ? (
    <Label className="fluent-field__label" data-required={required || undefined}>
      {text}
    </Label>
  ) : null;
}

export function Desc({ text, children }: { text?: string; children?: ReactNode }) {
  return text ? (
    <Text slot="description" className="fluent-field__hint">
      {text}
      {children}
    </Text>
  ) : null;
}

/** ErrorCircle12Filled-style glyph: filled disc with the exclamation cut out. */
const ErrorGlyph = () => (
  <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden className="fluent-tf__error-icon">
    <path
      fill="currentColor"
      fillRule="evenodd"
      d="M6 1a5 5 0 1 0 0 10A5 5 0 0 0 6 1zM5.5 3.5a.5.5 0 0 1 1 0v3a.5.5 0 0 1-1 0v-3zM6 9.25a.6.6 0 1 1 0-1.2.6.6 0 0 1 0 1.2z"
    />
  </svg>
);

export function Err({ text }: { text?: string }) {
  return <FieldError className="fluent-field__error fluent-tf__error">{text ? <><ErrorGlyph />{text}</> : null}</FieldError>;
}
