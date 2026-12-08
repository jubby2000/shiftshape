'use client';
/**
 * Shared Carbon building blocks. Every theme-carbon group may import from here.
 *
 *  - cx(...)       join class names, skipping falsy values.
 *  - Loading       Carbon "small" loading spinner (16px, 48% arc, 690ms linear rotation),
 *                  stroke = currentColor. CSS: .carbon-loading in styles/actions.css.
 *  - FieldHead     RAC <Label> + helper <Text slot="description"> (.carbon-label / .carbon-helper).
 *  - FieldFoot     RAC <FieldError> with the filled error icon (.carbon-error).
 *  See also lib/layers.ts: layerOf(depth) and clampProps(truncate).
 */
import { FieldError, Label, Text } from 'react-aria-components';
import { icons } from '../icons';

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

/** packages/styles/scss/components/loading: viewBox 0 0 100 100, r=44, stroke 16 (small), 48% arc. */
export function Loading() {
  return (
    <svg className="carbon-loading" viewBox="0 0 100 100" aria-hidden focusable="false">
      <circle cx={50} cy={50} r={44} />
    </svg>
  );
}

export function FieldHead({ label, description }: { label?: string; description?: string }) {
  return (
    <>
      {label && <Label className="carbon-label">{label}</Label>}
      {description && (
        <Text slot="description" className="carbon-helper">
          {description}
        </Text>
      )}
    </>
  );
}

export function FieldFoot({ errorMessage }: { errorMessage?: string }) {
  const E = icons.error!;
  return (
    <FieldError className="carbon-error">
      <E size={16} />
      <span>{errorMessage}</span>
    </FieldError>
  );
}
