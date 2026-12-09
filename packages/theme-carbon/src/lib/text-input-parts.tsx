'use client';
/**
 * Shared field furniture for the Carbon text-input and pickers groups.
 * Numbers: carbon-design-system/carbon packages/styles/scss/components/{form,text-input,list-box}.
 *
 *  - useFieldSize()   'sm' (32px) in compact regions (Toolbar, Table), else 'md' (40px). Carbon's
 *                     default control height is md; the contract has no size prop.
 *  - useLayerAttr()   the data-cds-layer value for portaled popovers, so a menu opened from a field
 *                     inside a Surface reads the same layer tokens as the field (lib/layers.ts).
 *  - Head / Foot      label (+ optional counter) above, helper and requirement below the box.
 *  - Invalid          the filled error icon that sits inside the box, shown by [data-invalid].
 *  - fieldProps       the RAC field props every contract field shares.
 */
import { FieldError, Label, Text } from 'react-aria-components';
import { Icon, useLayout } from '@shapeshift/core';
import { layerOf } from './layers';

export function useFieldSize(): 'sm' | 'md' {
  return useLayout().density === 'compact' ? 'sm' : 'md';
}

export function useLayerAttr(): 1 | 2 | undefined {
  const depth = useLayout().depth;
  return depth > 0 ? layerOf(depth).ctx : undefined;
}

export function Head({ label, counter }: { label?: string; counter?: string }) {
  if (!label && !counter) return null;
  return (
    <div className="carbon-labelrow">
      {label ? <Label className="carbon-label">{label}</Label> : <span />}
      {counter && (
        <span className="carbon-counter" aria-hidden>
          {counter}
        </span>
      )}
    </div>
  );
}

/**
 * `withError={false}` for fields with no validation (SearchField): an always-empty
 * FieldError makes React Aria's aria-describedby differ between server and client.
 */
export function Foot({ description, errorMessage, withError = true }: { description?: string; errorMessage?: string; withError?: boolean }) {
  return (
    <>
      {description && (
        <Text slot="description" className="carbon-helper">
          {description}
        </Text>
      )}
      {withError && <FieldError className="carbon-requirement">{errorMessage}</FieldError>}
    </>
  );
}

/** Error icon inside the box (Carbon text-input__invalid-icon: 16px, right 16px). Hidden unless invalid. */
export function Invalid() {
  return (
    <span className="carbon-invalid-icon" aria-hidden>
      <Icon name="error" size={16} />
    </span>
  );
}

export function fieldProps(p: {
  isDisabled?: boolean;
  isReadOnly?: boolean;
  isRequired?: boolean;
  isInvalid?: boolean;
  name?: string;
  'aria-label'?: string;
}) {
  return {
    isDisabled: p.isDisabled,
    isReadOnly: p.isReadOnly,
    isRequired: p.isRequired,
    isInvalid: p.isInvalid,
    name: p.name,
    'aria-label': p['aria-label'],
  };
}
