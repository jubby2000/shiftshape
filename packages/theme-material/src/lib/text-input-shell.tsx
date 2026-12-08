'use client';
import { forwardRef, type ReactNode } from 'react';
import { FieldError, Group, Label, Text } from 'react-aria-components';
import { ErrorIcon } from '../icons';
import { Ripple } from './ripple';

/**
 * Shared M3 text-field shell for every field-like component (TextField, NumberField, Select,
 * ComboBox, TagField, DatePicker, DateRangePicker, TimeField).
 *
 * Usage: the RAC field root gets `className={fieldClass('filled')}`; inside it
 *   <FieldContainer label=... leading=... trailing=...> ...input parts... </FieldContainer>
 *   <FieldSupport counter="3 / 80" />
 * Floating label is pure CSS (see styles/text-input.css): the label rests while the input is
 * `:placeholder-shown` (every Input here gets placeholder=" " when it has a label), or a Select
 * value is a placeholder, and floats otherwise. Fields built on date segments always float.
 *
 * Source of numbers: material-web tokens/versions/latest/sass `_md-comp-filled-text-field.scss`
 * (container 56, active indicator 1px / 2px focus, shape corner-extra-small-top, container
 * surface-container-highest) and `_md-comp-outlined-text-field.scss` (outline 1px, focus 3px,
 * shape corner-extra-small, outline color `outline`).
 */

export type FieldVariant = 'filled' | 'outlined';

export const fieldClass = (variant: FieldVariant, ...extra: (string | false | undefined)[]) =>
  ['material-tf', `material-tf--${variant}`, ...extra].filter(Boolean).join(' ');

interface ContainerProps {
  variant?: FieldVariant;
  label?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  /** Prefix / suffix text: the label always floats when either is present. */
  prefix?: string;
  suffix?: string;
  multiline?: boolean;
  /** Marks the container as always floated (date segments, tag chips). */
  alwaysFloat?: boolean;
  /** Render the container as a RAC Group (date pickers: the popover anchors to it). */
  asGroup?: boolean;
  children: ReactNode;
}

export const FieldContainer = forwardRef<HTMLDivElement, ContainerProps>(function FieldContainer(
  { variant = 'filled', label, leading, trailing, prefix, suffix, multiline, alwaysFloat, asGroup, children },
  ref,
) {
  const affix = !!(prefix || suffix);
  const Root = asGroup ? Group : 'div';
  return (
    <Root
      ref={ref}
      className="material-tf__container"
      data-has-label={label ? '' : undefined}
      data-has-leading={leading ? '' : undefined}
      data-multiline={multiline ? '' : undefined}
      data-affix={affix || alwaysFloat ? '' : undefined}
    >
      {variant === 'outlined' && (
        <span className="material-tf__outline" aria-hidden>
          <span className="material-tf__outline-start" />
          {label && (
            <span className="material-tf__outline-notch">
              <span><span>{label}</span></span>
            </span>
          )}
          <span className="material-tf__outline-end" />
        </span>
      )}
      {leading && <span className="material-tf__leading" aria-hidden>{leading}</span>}
      {label && <Label className="material-tf__label">{label}</Label>}
      <div className="material-tf__body">
        <div className="material-tf__row">
          {prefix && <span className="material-tf__affix material-tf__affix--prefix">{prefix}</span>}
          {children}
          {suffix && <span className="material-tf__affix material-tf__affix--suffix">{suffix}</span>}
        </div>
      </div>
      <span className="material-tf__error-icon" aria-hidden><ErrorIcon size={24} /></span>
      {trailing && <span className="material-tf__trailing">{trailing}</span>}
      {variant === 'filled' && <span className="material-tf__indicator" aria-hidden />}
    </Root>
  );
});

/** Supporting text row: description, or the error (CSS hides the description while invalid), plus an optional counter. */
export function FieldSupport({ description, errorMessage, counter }: { description?: string; errorMessage?: string; counter?: string }) {
  return (
    <div className="material-tf__support">
      <div className="material-tf__support-text">
        {description && <Text slot="description" className="material-tf__description">{description}</Text>}
        <FieldError className="material-tf__error">{errorMessage}</FieldError>
      </div>
      {counter && <span className="material-tf__counter">{counter}</span>}
    </div>
  );
}

/** 40dp round icon button used inside fields (steppers, dropdown arrow, calendar button). */
export function fieldButtonClass(extra?: string) {
  return ['material-tf__icon-btn md-stateful', extra].filter(Boolean).join(' ');
}

export function FieldButtonInner({ children }: { children: ReactNode }) {
  return (
    <>
      <Ripple centered />
      {children}
    </>
  );
}
