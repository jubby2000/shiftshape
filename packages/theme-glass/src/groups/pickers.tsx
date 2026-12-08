'use client';
import { useState } from 'react';
import {
  Button,
  ColorArea,
  ColorField,
  ColorPicker as RACColorPicker,
  ColorSlider,
  ColorSwatch,
  ColorSwatchPicker,
  ColorSwatchPickerItem,
  ColorThumb,
  ComboBox as RACComboBox,
  DatePicker as RACDatePicker,
  DateRangePicker as RACDateRangePicker,
  Dialog,
  Group,
  Input,
  ListBox,
  parseColor,
  Popover,
  Select as RACSelect,
  SelectValue,
  SliderTrack,
  TimeField as RACTimeField,
  type Color,
} from 'react-aria-components';
import type { Item, ThemeComponents } from '@shapeshift/core';
import { cx, FieldFoot, FieldLabel, GlyphCalendar, GlyphDown, GlyphUpDown } from '../lib/text-input-parts';
import { CalendarView, renderItem, Segments, SegmentStepper } from '../lib/pickers-parts';

// Apple: Select, ComboBox, DatePicker, DateRangePicker, Calendar, TimeField, ColorPicker.
// Styles: ../styles/pickers.css.
//
// Sources: AppKit NSPopUpButton (accent-filled double chevron cap, menu with check column,
// 5px item radius, accent highlight), NSComboBox, NSDatePicker (text field + stepper,
// graphical calendar), NSColorPanel; iOS UIMenu pull-down (44pt rows, hairline separators),
// UIDatePicker compact (tertiarySystemFill pill) and inline calendar, UIColorPickerViewController.
// HIG: "Pop-up buttons", "Pull-down buttons", "Combo boxes", "Date pickers", "Color wells",
// "Menus". Menus are frosted/liquid glass through the shared .gl-glass classes (plain CSS
// path of lib/glass.ts; the popover size is not known up front, so no refraction filter).

const POP = 'glass-lb gl-glass gl-m-regular';

/* ------------------------------------------------------------------ Select */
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
  placeholder = 'Select',
}) => (
  <RACSelect
    className="glass-field glass-select"
    selectedKey={selectedKey}
    defaultSelectedKey={defaultSelectedKey}
    onSelectionChange={(k) => onSelectionChange?.(k as string | number | null)}
    placeholder={placeholder}
    isInvalid={isInvalid}
    isDisabled={isDisabled}
    isRequired={isRequired}
    name={name}
    aria-label={label ? undefined : ariaLabel}
  >
    {label && <FieldLabel required={isRequired}>{label}</FieldLabel>}
    <Button className="glass-select__btn">
      <SelectValue className="glass-select__value">
        {({ selectedItem, isPlaceholder }) => (isPlaceholder ? placeholder : (selectedItem as Item | null)?.label)}
      </SelectValue>
      <span className="glass-select__cap" aria-hidden><GlyphUpDown size={7} /></span>
    </Button>
    <FieldFoot description={description} errorMessage={errorMessage} />
    <Popover className={cx(POP, 'glass-select__pop')} offset={5}>
      <ListBox className="glass-lb__list" items={items}>
        {renderItem}
      </ListBox>
    </Popover>
  </RACSelect>
);

/* ---------------------------------------------------------------- ComboBox */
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
}) => (
  <RACComboBox
    className="glass-field glass-combo"
    defaultItems={items}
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
    aria-label={label ? undefined : ariaLabel}
  >
    {label && <FieldLabel required={isRequired}>{label}</FieldLabel>}
    <Group className="glass-field__box glass-combo__box">
      <Input className="glass-field__input" placeholder={placeholder} />
      <Button className="glass-combo__btn" aria-label="Show suggestions">
        <GlyphDown size={9} />
      </Button>
    </Group>
    <FieldFoot description={description} errorMessage={errorMessage} />
    <Popover className={cx(POP, 'glass-select__pop')} offset={5}>
      <ListBox className="glass-lb__list">{renderItem}</ListBox>
    </Popover>
  </RACComboBox>
);

/* -------------------------------------------------------------- DatePicker */
const PopCalendar = ({ range }: { range?: boolean }) => (
  <Popover className={cx(POP, 'glass-cal-pop')} placement="bottom start" offset={6}>
    <Dialog className="glass-cal-dialog" aria-label={range ? 'Choose dates' : 'Choose date'}>
      <CalendarView range={range} />
    </Dialog>
  </Popover>
);

const TriggerButton = () => (
  <Button className="glass-dp__trigger" aria-label="Open calendar">
    <GlyphCalendar />
  </Button>
);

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
  granularity,
}) => (
  <RACDatePicker
    className="glass-field glass-dp"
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
    aria-label={label ? undefined : (ariaLabel ?? 'Date')}
  >
    {label && <FieldLabel required={isRequired}>{label}</FieldLabel>}
    <div className="glass-dp__row">
      <Group className="glass-field__box glass-dp__group">
        <Segments />
        <TriggerButton />
      </Group>
      <SegmentStepper />
    </div>
    <FieldFoot description={description} errorMessage={errorMessage} />
    <PopCalendar />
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
    className="glass-field glass-dp glass-dp--range"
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
    aria-label={label ? undefined : (ariaLabel ?? 'Date range')}
  >
    {label && <FieldLabel required={isRequired}>{label}</FieldLabel>}
    <div className="glass-dp__row">
      <Group className="glass-field__box glass-dp__group">
        <Segments slot="start" />
        <span className="glass-dp__dash" aria-hidden>–</span>
        <Segments slot="end" />
        <TriggerButton />
      </Group>
    </div>
    <FieldFoot description={description} errorMessage={errorMessage} />
    <PopCalendar range />
  </RACDateRangePicker>
);

/* ---------------------------------------------------------------- Calendar */
// shortcut: with isRange the contract's onChange(DateValue) receives the range end; `value`
// is ignored in range mode (a single DateValue cannot describe a range).
const Calendar: ThemeComponents['Calendar'] = ({ value, defaultValue, onChange, minValue, maxValue, isDateUnavailable, isRange, 'aria-label': ariaLabel }) => (
  <CalendarView
    range={isRange}
    value={value}
    defaultValue={defaultValue}
    onChange={onChange}
    onRangeChange={(r) => onChange?.(r.end)}
    minValue={minValue}
    maxValue={maxValue}
    isDateUnavailable={isDateUnavailable}
    aria-label={ariaLabel}
  />
);

/* --------------------------------------------------------------- TimeField */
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
    className="glass-field glass-dp glass-tm"
    value={value}
    defaultValue={defaultValue}
    onChange={onChange}
    hourCycle={hourCycle}
    isInvalid={isInvalid}
    isDisabled={isDisabled}
    isRequired={isRequired}
    isReadOnly={isReadOnly}
    name={name}
    aria-label={label ? undefined : (ariaLabel ?? 'Time')}
  >
    {label && <FieldLabel required={isRequired}>{label}</FieldLabel>}
    <div className="glass-dp__row">
      <div className="glass-field__box glass-dp__group">
        <Segments />
      </div>
      <SegmentStepper />
    </div>
    <FieldFoot description={description} errorMessage={errorMessage} />
  </RACTimeField>
);

/* -------------------------------------------------------------- ColorPicker */
const toHsb = (c: string): Color | null => {
  try {
    return parseColor(c).toFormat('hsb');
  } catch {
    return null;
  }
};

// An inline panel on a glass surface: saturation/brightness area, hue slider with the
// current color well, hex field, preset swatches. The color is kept in HSB internally so
// the hue survives grey/black picks (hex alone cannot hold it).
const ColorPicker: ThemeComponents['ColorPicker'] = ({ label, value, defaultValue = '#007AFF', onChange, swatches }) => {
  const [color, setColor] = useState<Color>(() => toHsb(value ?? defaultValue) ?? parseColor('#007AFF').toFormat('hsb'));
  const incoming = value !== undefined ? toHsb(value) : null;
  if (incoming && incoming.toString('hex') !== color.toString('hex')) setColor(incoming);
  const thumb = ({ defaultStyle }: { defaultStyle: React.CSSProperties }) => ({ ...defaultStyle });
  return (
    <div className="glass-field glass-color-wrap" role="group" aria-label={label ?? 'Color'}>
      {label && <span className="glass-field__label" aria-hidden>{label}</span>}
      <RACColorPicker
        value={color}
        onChange={(c) => {
          const hsb = c.toFormat('hsb');
          setColor(hsb);
          onChange?.(c.toString('hex'));
        }}
      >
        <div className="glass-color gl-glass gl-m-regular">
          <ColorArea className="glass-color__area" colorSpace="hsb" xChannel="saturation" yChannel="brightness" aria-label="Saturation and brightness">
            <ColorThumb className="glass-color__thumb" style={thumb} />
          </ColorArea>
          <div className="glass-color__row">
            <ColorSwatch className="glass-color__well" aria-label="Current color" />
            <ColorSlider className="glass-color__hue" colorSpace="hsb" channel="hue" aria-label="Hue">
              <SliderTrack className="glass-color__track">
                <ColorThumb className="glass-color__thumb glass-color__thumb--hue" style={thumb} />
              </SliderTrack>
            </ColorSlider>
          </div>
          <div className="glass-color__row">
            <ColorField className="glass-color__hex" aria-label="Hex color">
              <Input className="glass-color__hexinput" />
            </ColorField>
            {swatches && swatches.length > 0 && (
              <ColorSwatchPicker className="glass-color__swatches" aria-label="Swatches">
                {swatches.map((s) => (
                  <ColorSwatchPickerItem key={s} color={s} className="glass-color__sw">
                    <ColorSwatch className="glass-color__swatch" />
                  </ColorSwatchPickerItem>
                ))}
              </ColorSwatchPicker>
            )}
          </div>
        </div>
      </RACColorPicker>
    </div>
  );
};

export const pickers: Partial<ThemeComponents> = { Select, ComboBox, DatePicker, DateRangePicker, Calendar, TimeField, ColorPicker };
