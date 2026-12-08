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
  Label,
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
import { CalendarBody, PickList } from '../lib/pickers-parts';
import { Backdrop, Err, Help, SelectCaret } from '../lib/text-input-parts';

// Polaris: Select, ComboBox, DatePicker, DateRangePicker, Calendar, TimeField, ColorPicker.
// Styles in ../styles/pickers.css; field chrome (.polaris-tf*) is shared with text-input.css.
//
// Select = polaris-react Select (value + SelectIcon over a Backdrop) with a Listbox popover
// instead of the native menu. ComboBox = Combobox + Listbox with a TextField activator.
// DatePicker = TextField (calendar icon) + Popover + DatePicker. DateRangePicker = the same
// with allowRange and two months. Calendar = DatePicker on its own. TimeField has no Polaris
// component: a TextField with a clock icon holding the time segments. ColorPicker = ColorPicker
// (160px area + 24px hue bar) with a hex TextField and swatches below.

const Lab = ({ text }: { text?: string }) => (text ? <Label className="polaris-label">{text}</Label> : null);

const common = (p: { isDisabled?: boolean; isReadOnly?: boolean; isRequired?: boolean; isInvalid?: boolean; name?: string; 'aria-label'?: string }) => ({
  isDisabled: p.isDisabled,
  isReadOnly: p.isReadOnly,
  isRequired: p.isRequired,
  isInvalid: p.isInvalid,
  name: p.name,
  'aria-label': p['aria-label'],
});

function Select({ label, description, errorMessage, items, selectedKey, defaultSelectedKey, onSelectionChange, placeholder, ...rest }: SelectProps) {
  return (
    <RSelect
      className="polaris-field polaris-tf polaris-select"
      selectedKey={selectedKey}
      defaultSelectedKey={defaultSelectedKey}
      onSelectionChange={(k) => onSelectionChange?.(k as never)}
      placeholder={placeholder ?? 'Select'}
      isDisabled={rest.isDisabled}
      isRequired={rest.isRequired}
      isInvalid={rest.isInvalid}
      name={rest.name}
      aria-label={rest['aria-label']}
    >
      <Lab text={label} />
      <Button className="polaris-tf__control polaris-select__btn">
        <SelectValue className="polaris-select__value" />
        <span className="polaris-select__icon" aria-hidden>
          <SelectCaret />
        </span>
        <Backdrop />
      </Button>
      <Help text={description} />
      <Err text={errorMessage} />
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
  return (
    <RComboBox
      className="polaris-field polaris-tf polaris-combo"
      selectedKey={selectedKey}
      defaultSelectedKey={defaultSelectedKey}
      onSelectionChange={(k) => onSelectionChange?.(k as never)}
      inputValue={inputValue}
      onInputChange={onInputChange}
      allowsCustomValue={allowsCustomValue}
      {...common(rest)}
    >
      <Lab text={label} />
      <Group className="polaris-tf__control">
        <Input className="polaris-tf__input" placeholder={placeholder} />
        <Button className="polaris-tf__suffix-btn" aria-label="Show options">
          <SelectCaret />
        </Button>
        <Backdrop />
      </Group>
      <Help text={description} />
      <Err text={errorMessage} />
      <PickList items={items} />
    </RComboBox>
  );
}

const Segments = ({ slot }: { slot?: 'start' | 'end' }) => (
  <DateInput className="polaris-dateinput" slot={slot}>
    {(seg) => <DateSegment segment={seg} className="polaris-dateseg" />}
  </DateInput>
);

const CalButton = () => (
  <Button className="polaris-tf__suffix-btn" aria-label="Open calendar">
    <Icon name="calendar" size={20} />
  </Button>
);

function DatePicker({ label, description, errorMessage, value, defaultValue, onChange, minValue, maxValue, granularity, ...rest }: DatePickerProps) {
  return (
    <RDatePicker
      className="polaris-field polaris-tf polaris-datepicker"
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      minValue={minValue}
      maxValue={maxValue}
      granularity={granularity}
      {...common(rest)}
    >
      <Lab text={label} />
      <Group className="polaris-tf__control">
        <Segments />
        <CalButton />
        <Backdrop />
      </Group>
      <Help text={description} />
      <Err text={errorMessage} />
      <Popover className="polaris-pk-pop polaris-pk-pop--cal" offset={4}>
        <Dialog className="polaris-cal-dialog">
          <RCalendar className="polaris-cal">
            <CalendarBody />
          </RCalendar>
        </Dialog>
      </Popover>
    </RDatePicker>
  );
}

function DateRangePicker({ label, description, errorMessage, value, defaultValue, onChange, minValue, maxValue, ...rest }: DateRangePickerProps) {
  return (
    <RDateRangePicker
      className="polaris-field polaris-tf polaris-datepicker polaris-daterange"
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      minValue={minValue}
      maxValue={maxValue}
      {...common(rest)}
    >
      <Lab text={label} />
      <Group className="polaris-tf__control">
        <Segments slot="start" />
        <span className="polaris-daterange__sep" aria-hidden>
          –
        </span>
        <Segments slot="end" />
        <CalButton />
        <Backdrop />
      </Group>
      <Help text={description} />
      <Err text={errorMessage} />
      <Popover className="polaris-pk-pop polaris-pk-pop--cal" offset={4}>
        <Dialog className="polaris-cal-dialog">
          <RangeCalendar className="polaris-cal polaris-cal--range" visibleDuration={{ months: 2 }}>
            <CalendarBody months={2} />
          </RangeCalendar>
        </Dialog>
      </Popover>
    </RDateRangePicker>
  );
}

function Calendar({ value, defaultValue, onChange, rangeValue, defaultRangeValue, onRangeChange, minValue, maxValue, isDateUnavailable, isRange, 'aria-label': ariaLabel }: CalendarProps) {
  if (isRange) {
    return (
      <RangeCalendar
        className="polaris-cal polaris-cal--range polaris-cal--standalone"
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
      className="polaris-cal polaris-cal--standalone"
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
  return (
    <RTimeField
      className="polaris-field polaris-tf polaris-timefield"
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      hourCycle={hourCycle}
      {...common(rest)}
    >
      <Lab text={label} />
      <Group className="polaris-tf__control">
        <span className="polaris-tf__icon">
          <Icon name="clock" size={20} />
        </span>
        <Segments />
        <Backdrop />
      </Group>
      <Help text={description} />
      <Err text={errorMessage} />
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
    <RColorPicker value={safe(value)} defaultValue={safe(defaultValue) ?? parseColor('#3B82F6')} onChange={(c) => onChange?.(c.toString('hex'))}>
      <div className="polaris-color">
        {label && <span className="polaris-label">{label}</span>}
        <div className="polaris-color__pick">
          <ColorArea className="polaris-color__area" colorSpace="hsb" xChannel="saturation" yChannel="brightness" aria-label="Saturation and brightness">
            <ColorThumb className="polaris-color__thumb" />
          </ColorArea>
          <ColorSlider className="polaris-color__hue" colorSpace="hsb" channel="hue" orientation="vertical" aria-label="Hue">
            <SliderTrack className="polaris-color__track">
              <ColorThumb className="polaris-color__thumb" />
            </SliderTrack>
          </ColorSlider>
        </div>
        <ColorField className="polaris-field polaris-tf polaris-color__hex" aria-label="Hex color">
          <div className="polaris-tf__control">
            <ColorSwatch className="polaris-color__now" />
            <Input className="polaris-tf__input" />
            <Backdrop />
          </div>
        </ColorField>
        {swatches && swatches.length > 0 && (
          <ColorSwatchPicker className="polaris-color__swatches" aria-label="Preset colors">
            {swatches.map((s) => (
              <ColorSwatchPickerItem key={s} color={s} className="polaris-color__sw">
                <ColorSwatch className="polaris-color__sw-fill" />
              </ColorSwatchPickerItem>
            ))}
          </ColorSwatchPicker>
        )}
      </div>
    </RColorPicker>
  );
}

export const pickers: Partial<ThemeComponents> = { Select, ComboBox, DatePicker, DateRangePicker, Calendar, TimeField, ColorPicker };
