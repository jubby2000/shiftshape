'use client';
/**
 * Shared Geist building blocks. Every theme-geist group may import from here.
 *
 *  - cx(...)          join class names, skipping falsy values.
 *  - Spinner          Geist's 12-spoke loading spinner (currentColor). Size via the CSS
 *                     variable --spinner-size (16px default). CSS: styles/tokens.css (.geist-spinner).
 *  - FieldHead        RAC <Label> + description <Text slot="description"> for a field.
 *  - FieldFoot        RAC <FieldError> for a field.
 *
 * Field classes (.geist-field, .geist-label, .geist-description, .geist-error) are defined in
 * styles/tokens.css so every group can rely on them. Type utilities (.geist-t-copy-14,
 * .geist-t-label-14, .geist-t-heading-24, .geist-t-button-14, ...) are there too.
 */
import type { CSSProperties } from 'react';
import { FieldError, Label, Text } from 'react-aria-components';

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

const spokes = Array.from({ length: 12 }, (_, i) => i + 1);

export function Spinner({ size }: { size?: number }) {
  return (
    <span className="geist-spinner" aria-hidden style={size ? ({ '--spinner-size': `${size}px` } as CSSProperties) : undefined}>
      {spokes.map((i) => (
        <i key={i} style={{ '--i': i } as CSSProperties} />
      ))}
    </span>
  );
}

export function FieldHead({ label, description }: { label?: string; description?: string }) {
  return (
    <>
      {label && <Label className="geist-label">{label}</Label>}
      {description && (
        <Text slot="description" className="geist-description">
          {description}
        </Text>
      )}
    </>
  );
}

export function FieldFoot({ errorMessage }: { errorMessage?: string }) {
  return <FieldError className="geist-error">{errorMessage}</FieldError>;
}
