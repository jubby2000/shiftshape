'use client';
/**
 * Shared Polaris building blocks. Every theme-polaris group may import from here.
 *
 *  - cx(...)       join class names, skipping falsy values.
 *  - Spinner       the Polaris Spinner (polaris-react Spinner: an open 20px ring turning once per
 *                  500ms, linear). Colour is currentColor. CSS: .polaris-spinner in actions.css.
 *  - FieldHead     RAC <Label> + description <Text slot="description"> for a field.
 *  - FieldFoot     RAC <FieldError> in Polaris' critical inline-error style.
 *
 * Field classes (.polaris-field, .polaris-label, .polaris-description, .polaris-error) live in
 * styles/tokens.css so every group can rely on them.
 */
import { FieldError, Label, Text } from 'react-aria-components';

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

export function Spinner({ size = 20 }: { size?: number }) {
  return (
    <span className="polaris-spinner" aria-hidden style={{ width: size, height: size }}>
      <svg viewBox="0 0 20 20" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="10" cy="10" r="7.5" strokeOpacity="0.25" />
        <path d="M10 2.5a7.5 7.5 0 0 1 7.5 7.5" />
      </svg>
    </span>
  );
}

export function FieldHead({ label, description }: { label?: string; description?: string }) {
  return (
    <>
      {label && <Label className="polaris-label">{label}</Label>}
      {description && (
        <Text slot="description" className="polaris-description">
          {description}
        </Text>
      )}
    </>
  );
}

export function FieldFoot({ errorMessage }: { errorMessage?: string }) {
  return <FieldError className="polaris-error">{errorMessage}</FieldError>;
}
