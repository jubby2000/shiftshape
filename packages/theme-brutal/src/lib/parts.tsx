'use client';
/**
 * Shared Brutal building blocks. Every theme-brutal group may import from here.
 *
 *  - cx(...)          join class names, skipping falsy values.
 *  - BlockSpinner     the stepped pending indicator: four square blocks that light up one
 *                     after another around a 2x2 grid (steps(1), no easing). Colour is
 *                     currentColor. Its CSS lives in styles/actions.css (.brutal-spinner).
 *  - FieldHead        RAC <Label> + description <Text slot="description"> for a field.
 *  - FieldFoot        RAC <FieldError> rendered as a flat critical block.
 *
 * The CSS for the field classes (.brutal-field, .brutal-label, .brutal-description,
 * .brutal-error) lives in styles/tokens.css so every group can rely on it.
 */
import { FieldError, Label, Text } from 'react-aria-components';

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

export function BlockSpinner() {
  return (
    <span className="brutal-spinner" aria-hidden>
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}

export function FieldHead({ label, description }: { label?: string; description?: string }) {
  return (
    <>
      {label && <Label className="brutal-label">{label}</Label>}
      {description && (
        <Text slot="description" className="brutal-description">
          {description}
        </Text>
      )}
    </>
  );
}

export function FieldFoot({ errorMessage }: { errorMessage?: string }) {
  return <FieldError className="brutal-error">{errorMessage}</FieldError>;
}
