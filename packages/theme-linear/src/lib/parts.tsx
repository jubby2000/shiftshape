'use client';
import { FieldError, Label, Text } from 'react-aria-components';

/** Shared Linear building blocks. Every Linear group may import from here. */
export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

/** Pending spinner: a 270 degree arc, 14px, currentColor (Linear's loading ring). CSS: .ln-spinner in actions.css. */
export function Spinner() {
  return (
    <svg className="ln-spinner" viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden focusable="false">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity=".25" strokeWidth="1.75" />
      <path d="M8 2a6 6 0 0 1 6 6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

/** Field label + description (RAC slots). Classes `.ln-label` / `.ln-description` live in tokens.css. */
export function FieldHead({ label, description }: { label?: string; description?: string }) {
  return (
    <>
      {label && <Label className="ln-label">{label}</Label>}
      {description && (
        <Text slot="description" className="ln-description">
          {description}
        </Text>
      )}
    </>
  );
}

export function FieldFoot({ errorMessage }: { errorMessage?: string }) {
  return <FieldError className="ln-error">{errorMessage}</FieldError>;
}

/** Truncate: true = one line, n = clamp n lines. Returns data attrs plus the clamp variable. */
export function clampProps(truncate: boolean | number | undefined) {
  if (!truncate) return { attrs: {}, style: {} };
  const lines = truncate === true ? 1 : Math.max(1, Math.floor(truncate));
  return { attrs: { 'data-truncate': lines === 1 ? 'one' : 'clamp' }, style: { '--ln-lines': lines } as Record<string, number> };
}
