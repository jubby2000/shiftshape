'use client';
import type { CSSProperties } from 'react';

/**
 * Fluent UI v9 Spinner (react-spinner useSpinnerStyles): a ring with a rotating arc tail, drawn with
 * masks and conic gradients in tokens.css (.fluent-spinner). Sizes follow the v9 scale:
 * 16/20/24/28 use a 2px stroke, 32/36/40 use 3px, 44 uses 4px.
 */
export function FluentSpinner({ size = 20, inverted, label }: { size?: number; inverted?: boolean; label?: string }) {
  const stroke = size <= 28 ? 2 : size <= 40 ? 3 : 4;
  return (
    <span
      className="fluent-spinner"
      data-inverted={inverted || undefined}
      role={label ? 'progressbar' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ '--fl-spinner-size': `${size}px`, '--fl-spinner-stroke': `${stroke}px` } as CSSProperties}
    >
      <span className="fluent-spinner__tail" />
    </span>
  );
}
