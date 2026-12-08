'use client';
import {
  Button,
  Calendar as RCalendar,
  ColorArea,
  ColorField,
  ColorPicker as RColorPicker,
  ColorSlider,
  ColorSwatch,
  ColorSwatchPicker,
  ColorSwatchPickerItem,
  ColorThumb,
  ComboBox as RComboBox,
  DateInput,
  DatePicker as RDatePicker,
  DateRangePicker as RDateRangePicker,
  DateSegment,
  Dialog,
  Group,
  Input,
  Popover,
  RangeCalendar,
  Select as RSelect,
  SelectValue,
  SliderTrack,
  TimeField as RTimeField,
  parseColor,
} from 'react-aria-components';
import { Icon } from '@shapeshift/core';
import type {
  CalendarProps,
  ColorPickerProps,
  ComboBoxProps,
  DatePickerProps,
  DateRangePickerProps,
  SelectProps,
  ThemeComponents,
  TimeFieldProps,
} from '@shapeshift/core';
import { FieldFoot, FieldHead } from '../lib/parts';
import { CalendarBody, PickList } from '../lib/pickers-parts';
import { fieldProps, useFieldSize } from '../lib/text-input-parts';

// Geist: Select, ComboBox, DatePicker, DateRangePicker, Calendar, TimeField, ColorPicker.
// Styles in ../styles/pickers.css. Field chrome (.geist-box, .geist-cell) is shared with text-input.css.
// Sources: vercel.com/geist/select (sizes, placeholder, error, label, option copy rules), /combobox,
// /calendar-like pages are not published as such, so date / time / colour reuse the Input chrome and the menu material.

function Select({ label, description, errorMessage, items, selectedKey, defaultSelectedKey, onSelectionChange, placeholder, ...rest }: SelectProps) {
  const size = useFieldSize();
  return (
    <RSelect
      className="geist-field geist-tf geist-select"
      data-size={size}
      selectedKey={selectedKey}
      defaultSelectedKey={defaultSelectedKey}
      onSelectionChange={(k) => onSelectionChange?.(k as never)}
      placeholder={placeholder ?? 'Select…'}
      isDisabled={rest.isDisabled}
      isRequired={rest.isRequired}
      isInvalid={rest.isInvalid}
      name={rest.name}
      aria-label={rest['aria-label']}
    >
      <FieldHead label={label} description={description} />
      <Button className="geist-box geist-select__btn">
        <SelectValue className="geist-select__value" />
        <span className="geist-cell geist-select__chev" aria-hidden>
          <Icon name="chevronDown" size={16} />
        </span>
      </Button>
      <FieldFoot errorMessage={errorMessage} />
      <PickList items={items} />
    </RSelect>
  );
}

function ComboBox({
  label,
  description,
  errorMessage,
  items,
  selectedKey,
  defaultSelectedKey,
  onSelectionChange,
  inputValue,
  onInputChange,
  placeholder,
  allowsCustomValue,
  ...rest
}: ComboBoxProps) {
  const size = useFieldSize();
  return (
    <RComboBox
      className="geist-field geist-tf geist-combo"
      data-size={size}
      selectedKey={selectedKey}
      defaultSelectedKey={defaultSelectedKey}
      onSelectionChange={(k) => onSelectionChange?.(k as never)}
      inputValue={inputValue}
      onInputChange={onInputChange}
      allowsCustomValue={allowsCustomValue}
      {...fieldProps(rest)}
    >
      <FieldHead label={label} description={description} />
      <Group className="geist-box">
        <Input className="geist-input" placeholder={placeholder} />
        <Button className="geist-iconbtn" aria-label="Show options">
          <Icon name="chevronDown" size={16} />
        </Button>
      </Group>
      <FieldFoot errorMessage={errorMessage} />
      <PickList items={items} />
    </RComboBox>
  );
}

const Segments = ({ slot }: { slot?: 'start' | 'end' }) => (
  <DateInput className="geist-dateinput" slot={slot}>
    {(seg) => <DateSegment segment={seg} className="geist-seg" />}
  </DateInput>
);

function DatePicker({ label, description, errorMessage, value, defaultValue, onChange, minValue, maxValue, granularity, ...rest }: DatePickerProps) {
  const size = useFieldSize();
  return (
    <RDatePicker
      className="geist-field geist-tf geist-datepicker"
      data-size={size}
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      minValue={minValue}
      maxValue={maxValue}
      granularity={granularity}
      {...fieldProps(rest)}
    >
      <FieldHead label={label} description={description} />
      <Group className="geist-box">
        <Segments />
        <Button className="geist-iconbtn" aria-label="Open calendar">
          <Icon name="calendar" size={16} />
        </Button>
      </Group>
      <FieldFoot errorMessage={errorMessage} />
      <Popover className="geist-pk-pop geist-pk-pop--cal" offset={4}>
        <Dialog className="geist-cal-dialog">
          <RCalendar className="geist-cal">
            <CalendarBody />
          </RCalendar>
        </Dialog>
      </Popover>
    </RDatePicker>
  );
}

function DateRangePicker({ label, description, errorMessage, value, defaultValue, onChange, minValue, maxValue, ...rest }: DateRangePickerProps) {
  const size = useFieldSize();
  return (
    <RDateRangePicker
      className="geist-field geist-tf geist-datepicker geist-daterange"
      data-size={size}
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      minValue={minValue}
      maxValue={maxValue}
      {...fieldProps(rest)}
    >
      <FieldHead label={label} description={description} />
      <Group className="geist-box">
        <Segments slot="start" />
        <span className="geist-daterange__sep" aria-hidden>
          –
        </span>
        <Segments slot="end" />
        <Button className="geist-iconbtn" aria-label="Open calendar">
          <Icon name="calendar" size={16} />
        </Button>
      </Group>
      <FieldFoot errorMessage={errorMessage} />
      <Popover className="geist-pk-pop geist-pk-pop--cal" offset={4}>
        <Dialog className="geist-cal-dialog">
          <RangeCalendar className="geist-cal geist-cal--range">
            <CalendarBody />
          </RangeCalendar>
        </Dialog>
      </Popover>
    </RDateRangePicker>
  );
}

function Calendar({
  value,
  defaultValue,
  onChange,
  rangeValue,
  defaultRangeValue,
  onRangeChange,
  minValue,
  maxValue,
  isDateUnavailable,
  isRange,
  'aria-label': ariaLabel,
}: CalendarProps) {
  if (isRange) {
    return (
      <RangeCalendar
        className="geist-cal geist-cal--range geist-cal--standalone"
        aria-label={ariaLabel ?? 'Calendar'}
        value={rangeValue}
        defaultValue={defaultRangeValue}
        onChange={onRangeChange}
        minValue={minValue}
        maxValue={maxValue}
        isDateUnavailable={isDateUnavailable}
      >
        <CalendarBody />
      </RangeCalendar>
    );
  }
  return (
    <RCalendar
      className="geist-cal geist-cal--standalone"
      aria-label={ariaLabel ?? 'Calendar'}
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      minValue={minValue}
      maxValue={maxValue}
      isDateUnavailable={isDateUnavailable}
    >
      <CalendarBody />
    </RCalendar>
  );
}

function TimeField({ label, description, errorMessage, value, defaultValue, onChange, hourCycle, ...rest }: TimeFieldProps) {
  const size = useFieldSize();
  return (
    <RTimeField
      className="geist-field geist-tf geist-timefield"
      data-size={size}
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      hourCycle={hourCycle}
      {...fieldProps(rest)}
    >
      <FieldHead label={label} description={description} />
      <Group className="geist-box">
        <span className="geist-cell geist-cell--icon" aria-hidden>
          <Icon name="clock" size={16} />
        </span>
        <Segments />
      </Group>
      <FieldFoot errorMessage={errorMessage} />
    </RTimeField>
  );
}

function ColorPicker({ label, value, defaultValue, onChange, swatches }: ColorPickerProps) {
  const safe = (c?: string) => {
    try {
      return c ? parseColor(c) : undefined;
    } catch {
      return undefined;
    }
  };
  return (
    <RColorPicker
      value={safe(value)}
      defaultValue={safe(defaultValue) ?? parseColor('#0070F3')}
      onChange={(c) => onChange?.(c.toString('hex'))}
    >
      <div className="geist-field geist-color">
        {label && <span className="geist-label">{label}</span>}
        <div className="geist-color__panel">
          <ColorArea className="geist-color__area" colorSpace="hsb" xChannel="saturation" yChannel="brightness" aria-label="Saturation and brightness">
            <ColorThumb className="geist-color__thumb" />
          </ColorArea>
          <ColorSlider className="geist-color__slider" colorSpace="hsb" channel="hue" aria-label="Hue">
            <SliderTrack className="geist-color__track">
              <ColorThumb className="geist-color__thumb geist-color__thumb--bar" />
            </SliderTrack>
          </ColorSlider>
          <div className="geist-color__hex">
            <ColorSwatch className="geist-color__now" />
            <ColorField className="geist-tf geist-color__field" aria-label="Hex color">
              <Input className="geist-input geist-color__input" />
            </ColorField>
          </div>
          {swatches && swatches.length > 0 && (
            <ColorSwatchPicker className="geist-color__swatches" aria-label="Preset colors">
              {swatches.map((s) => (
                <ColorSwatchPickerItem key={s} color={s} className="geist-color__sw">
                  <ColorSwatch className="geist-color__sw-fill" />
                </ColorSwatchPickerItem>
              ))}
            </ColorSwatchPicker>
          )}
        </div>
      </div>
    </RColorPicker>
  );
}

export const pickers: Partial<ThemeComponents> = { Select, ComboBox, DatePicker, DateRangePicker, Calendar, TimeField, ColorPicker };
