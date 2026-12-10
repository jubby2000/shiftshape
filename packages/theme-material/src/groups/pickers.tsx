'use client';
import { useRef, type ReactNode } from 'react';
import {
  Button as RACButton,
  Calendar as RACCalendar,
  ColorArea,
  ColorField,
  ColorPicker as RACColorPicker,
  ColorSlider,
  ColorSwatch,
  ColorSwatchPicker,
  ColorSwatchPickerItem,
  ColorThumb,
  ComboBox as RACComboBox,
  DateInput,
  DatePicker as RACDatePicker,
  DateRangePicker as RACDateRangePicker,
  DateSegment,
  Dialog,
  Input,
  Popover,
  RangeCalendar,
  Select as RACSelect,
  SelectValue,
  SliderTrack,
  TimeField as RACTimeField,
  parseColor,
  type Color,
} from 'react-aria-components';
import type { ThemeComponents } from '@shiftshape/core';
import { CalendarIcon, CheckIcon, ChevronDownIcon, ClockIcon } from '../icons';
import { FieldButtonInner, FieldContainer, FieldSupport, fieldButtonClass, fieldClass } from '../lib/text-input-shell';
import { FieldMenu } from '../lib/text-input-menu';
import { CalendarBody } from '../lib/pickers-calendar';

// Material 3 Expressive: Select, ComboBox, DatePicker, DateRangePicker, Calendar, TimeField, ColorPicker.
// Styles for this group live in ../styles/pickers.css. Field shell + menu surface come from the text-input
// group (lib/text-input-shell.tsx, lib/text-input-menu.tsx, styles/text-input.css).

const Arrow = () => (
  <span className="material-tf__arrow" aria-hidden>
    <ChevronDownIcon size={24} />
  </span>
);

/* -------------------------------------------------------------------- Select */

/** M3 exposed dropdown menu: filled text field (read-only) + menu. The Button covers the whole container. */
const Select: ThemeComponents['Select'] = ({
  label,
  description,
  errorMessage,
  isInvalid,
  isDisabled,
  isRequired,
  name,
  'aria-label': ariaLabel,
  items,
  selectedKey,
  defaultSelectedKey,
  onSelectionChange,
  placeholder,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <RACSelect
      className={fieldClass('filled', 'material-tf--select')}
      selectedKey={selectedKey}
      defaultSelectedKey={defaultSelectedKey}
      onSelectionChange={(k) => onSelectionChange?.(k as string | number | null)}
      isInvalid={isInvalid}
      isDisabled={isDisabled}
      isRequired={isRequired}
      name={name}
      aria-label={ariaLabel ?? (label ? undefined : 'Select')}
    >
      <FieldContainer ref={ref} variant="filled" label={label} trailing={<Arrow />}>
        <RACButton className="material-tf__select-btn">
          <SelectValue className="material-tf__input material-tf__select-value">
            {({ selectedText, isPlaceholder }) => (isPlaceholder ? (label ? (placeholder ?? '') : (placeholder ?? 'Select')) : selectedText)}
          </SelectValue>
        </RACButton>
      </FieldContainer>
      <FieldSupport description={description} errorMessage={errorMessage} />
      <FieldMenu items={items} triggerRef={ref} />
    </RACSelect>
  );
};

/* ------------------------------------------------------------------ ComboBox */

const ComboBox: ThemeComponents['ComboBox'] = ({
  label,
  description,
  errorMessage,
  isInvalid,
  isDisabled,
  isRequired,
  isReadOnly,
  name,
  'aria-label': ariaLabel,
  items,
  selectedKey,
  defaultSelectedKey,
  onSelectionChange,
  inputValue,
  onInputChange,
  placeholder,
  allowsCustomValue,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <RACComboBox
      className={fieldClass('filled', 'material-tf--combo')}
      selectedKey={selectedKey}
      defaultSelectedKey={defaultSelectedKey}
      onSelectionChange={(k) => onSelectionChange?.(k as string | number | null)}
      inputValue={inputValue}
      onInputChange={onInputChange}
      allowsCustomValue={allowsCustomValue}
      isInvalid={isInvalid}
      isDisabled={isDisabled}
      isRequired={isRequired}
      isReadOnly={isReadOnly}
      name={name}
      aria-label={ariaLabel ?? (label ? undefined : 'Combo box')}
    >
      <FieldContainer
        ref={ref}
        variant="filled"
        label={label}
        trailing={
          <RACButton className={fieldButtonClass('material-tf__toggle')}>
            <FieldButtonInner><ChevronDownIcon size={24} /></FieldButtonInner>
          </RACButton>
        }
      >
        <Input className="material-tf__input" placeholder={placeholder ?? (label ? ' ' : undefined)} />
      </FieldContainer>
      <FieldSupport description={description} errorMessage={errorMessage} />
      <FieldMenu items={items} triggerRef={ref} />
    </RACComboBox>
  );
};

/* ------------------------------------------------------- Date / time fields */

function Segments({ slot }: { slot?: 'start' | 'end' }) {
  return (
    <DateInput slot={slot} className="material-tf__input material-tf__date">
      {(segment) => <DateSegment segment={segment} className="material-tf__seg" />}
    </DateInput>
  );
}

function CalendarButton() {
  return (
    <RACButton className={fieldButtonClass()} aria-label="Open calendar">
      <FieldButtonInner><CalendarIcon size={24} /></FieldButtonInner>
    </RACButton>
  );
}

/** Docked date picker surface: surface-container-high, corner-large, elevation 3 (md-comp-date-picker-docked). */
function DockedPopover({ children }: { children: ReactNode }) {
  return (
    <Popover className="material-cal material-cal--docked" placement="bottom start" offset={4}>
      <Dialog className="material-cal__dialog" aria-label="Choose date">
        {children}
      </Dialog>
    </Popover>
  );
}

const DatePicker: ThemeComponents['DatePicker'] = ({
  label,
  description,
  errorMessage,
  isInvalid,
  isDisabled,
  isRequired,
  isReadOnly,
  name,
  'aria-label': ariaLabel,
  value,
  defaultValue,
  onChange,
  minValue,
  maxValue,
  granularity = 'day',
}) => (
  <RACDatePicker
    className={fieldClass('filled', 'material-tf--date')}
    value={value}
    defaultValue={defaultValue}
    onChange={onChange}
    minValue={minValue}
    maxValue={maxValue}
    granularity={granularity}
    isInvalid={isInvalid}
    isDisabled={isDisabled}
    isRequired={isRequired}
    isReadOnly={isReadOnly}
    name={name}
    aria-label={ariaLabel ?? (label ? undefined : 'Date')}
  >
    <FieldContainer asGroup alwaysFloat variant="filled" label={label} trailing={<CalendarButton />}>
      <Segments />
    </FieldContainer>
    <FieldSupport description={description} errorMessage={errorMessage} />
    <DockedPopover>
      <RACCalendar className="material-cal__root">
        <CalendarBody />
      </RACCalendar>
    </DockedPopover>
  </RACDatePicker>
);

const DateRangePicker: ThemeComponents['DateRangePicker'] = ({
  label,
  description,
  errorMessage,
  isInvalid,
  isDisabled,
  isRequired,
  isReadOnly,
  name,
  'aria-label': ariaLabel,
  value,
  defaultValue,
  onChange,
  minValue,
  maxValue,
}) => (
  <RACDateRangePicker
    className={fieldClass('filled', 'material-tf--date')}
    value={value}
    defaultValue={defaultValue}
    onChange={onChange}
    minValue={minValue}
    maxValue={maxValue}
    isInvalid={isInvalid}
    isDisabled={isDisabled}
    isRequired={isRequired}
    isReadOnly={isReadOnly}
    startName={name ? `${name}-start` : undefined}
    endName={name ? `${name}-end` : undefined}
    aria-label={ariaLabel ?? (label ? undefined : 'Date range')}
  >
    <FieldContainer asGroup alwaysFloat variant="filled" label={label} trailing={<CalendarButton />}>
      <Segments slot="start" />
      <span className="material-tf__range-dash" aria-hidden>–</span>
      <Segments slot="end" />
    </FieldContainer>
    <FieldSupport description={description} errorMessage={errorMessage} />
    <DockedPopover>
      <RangeCalendar className="material-cal__root">
        <CalendarBody range />
      </RangeCalendar>
    </DockedPopover>
  </RACDateRangePicker>
);

/** Inline M3 date picker (the docked picker's calendar surface, in flow, no elevation). */
const Calendar: ThemeComponents['Calendar'] = ({ value, defaultValue, onChange, rangeValue, defaultRangeValue, onRangeChange, minValue, maxValue, isDateUnavailable, isRange, 'aria-label': ariaLabel }) => {
  if (isRange) {
    return (
      <RangeCalendar
        className="material-cal material-cal--inline material-cal__root"
        minValue={minValue}
        maxValue={maxValue}
        isDateUnavailable={isDateUnavailable}
        value={rangeValue}
        defaultValue={defaultRangeValue}
        onChange={onRangeChange}
        aria-label={ariaLabel ?? 'Date range'}
      >
        <CalendarBody range />
      </RangeCalendar>
    );
  }
  return (
    <RACCalendar
      className="material-cal material-cal--inline material-cal__root"
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      minValue={minValue}
      maxValue={maxValue}
      isDateUnavailable={isDateUnavailable}
      aria-label={ariaLabel ?? 'Date'}
    >
      <CalendarBody />
    </RACCalendar>
  );
};

const TimeField: ThemeComponents['TimeField'] = ({
  label,
  description,
  errorMessage,
  isInvalid,
  isDisabled,
  isRequired,
  isReadOnly,
  name,
  'aria-label': ariaLabel,
  value,
  defaultValue,
  onChange,
  hourCycle,
}) => (
  <RACTimeField
    className={fieldClass('filled', 'material-tf--date')}
    value={value}
    defaultValue={defaultValue}
    onChange={onChange}
    hourCycle={hourCycle}
    isInvalid={isInvalid}
    isDisabled={isDisabled}
    isRequired={isRequired}
    isReadOnly={isReadOnly}
    name={name}
    aria-label={ariaLabel ?? (label ? undefined : 'Time')}
  >
    <FieldContainer
      alwaysFloat
      variant="filled"
      label={label}
      trailing={
        <span className="material-tf__arrow" aria-hidden>
          <ClockIcon size={24} />
        </span>
      }
    >
      <Segments />
    </FieldContainer>
    <FieldSupport description={description} errorMessage={errorMessage} />
  </RACTimeField>
);

/* --------------------------------------------------------------- ColorPicker */

const safeColor = (c: string | undefined, fallback: string) => {
  try {
    return parseColor(c ?? fallback).toFormat('hsb');
  } catch {
    return parseColor(fallback).toFormat('hsb');
  }
};

/**
 * No official M3 color picker. Built from RAC ColorArea + hue ColorSlider + hex ColorField + ColorSwatchPicker
 * on an M3 surface-container-low card (corner-large 16dp). The area uses corner-medium (12dp); the hue slider uses the
 * M3 Expressive slider metrics (16dp full-round track, 4 x 44dp handle, Compose SliderTokens); the hex input is the
 * outlined text field; swatches are 40dp and morph from a circle to a corner-medium square when selected
 * (Expressive shape morph, spatial-fast spring).
 */
const ColorPicker: ThemeComponents['ColorPicker'] = ({ label, value, defaultValue, onChange, swatches }) => {
  const id = useRef(`mcp-${Math.random().toString(36).slice(2, 8)}`).current;
  return (
    <RACColorPicker
      value={value !== undefined ? safeColor(value, '#000000') : undefined}
      defaultValue={value === undefined ? safeColor(defaultValue, '#6750A4') : undefined}
      onChange={(c: Color) => onChange?.(c.toString('hex'))}
    >
      <div className="material-color" role="group" aria-labelledby={label ? id : undefined} aria-label={label ? undefined : 'Color picker'}>
        {label && <div id={id} className="material-color__title">{label}</div>}
        <ColorArea className="material-color__area" colorSpace="hsb" xChannel="saturation" yChannel="brightness">
          <ColorThumb className="material-color__area-thumb" />
        </ColorArea>
        <div className="material-color__row">
          <ColorSwatch className="material-color__preview" />
          <ColorSlider className="material-color__hue" colorSpace="hsb" channel="hue" aria-label="Hue">
            <SliderTrack className="material-color__hue-track">
              <ColorThumb className="material-color__hue-thumb" />
            </SliderTrack>
          </ColorSlider>
        </div>
        <ColorField className={fieldClass('outlined', 'material-color__hex')}>
          <FieldContainer variant="outlined" label="Hex">
            <Input className="material-tf__input" />
          </FieldContainer>
        </ColorField>
        {swatches && swatches.length > 0 && (
          <ColorSwatchPicker className="material-color__swatches" aria-label="Preset colors">
            {swatches.map((s) => (
              <ColorSwatchPickerItem key={s} color={s} className="material-color__swatch-item">
                <ColorSwatch className="material-color__swatch" />
                <span className="material-color__swatch-check" aria-hidden><CheckIcon size={20} /></span>
              </ColorSwatchPickerItem>
            ))}
          </ColorSwatchPicker>
        )}
      </div>
    </RACColorPicker>
  );
};

export const pickers: Partial<ThemeComponents> = { Select, ComboBox, DatePicker, DateRangePicker, Calendar, TimeField, ColorPicker };
