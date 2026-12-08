'use client';
/**
 * Shared pieces for Geist's text-input and pickers groups.
 *
 *  - useFieldSize()  'sm' inside a Toolbar / Table (compact density), else 'md'. The contract has no
 *                    size prop on fields, so the layout context decides (small 32 / medium 40, vercel.com/geist/input).
 *  - fieldProps()    the FieldBase props every RAC field takes, in one place.
 */
import { useLayout } from '@shapeshift/core';

export function useFieldSize(): 'sm' | 'md' {
  return useLayout().density === 'compact' ? 'sm' : 'md';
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
