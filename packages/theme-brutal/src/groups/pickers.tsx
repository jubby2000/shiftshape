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
  FieldError,
  Group,
  Input,
  Label,
  Popover,
  RangeCalendar,
  Select as RSelect,
  SelectValue,
  SliderTrack,
  Text,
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

// Brutal: Select, ComboBox, DatePicker, DateRangePicker, Calendar, TimeField, ColorPicker.
// Styles for this group live in ../styles/pickers.css. Field chrome (.brutal-box, cells,
// label tab) is shared with text-input.css.

const Desc = ({ text }: { text?: string }) =>
  text ? (
    <Text slot="description" className="brutal-description">
      {text}
    </Text>
  ) : null;
const Err = ({ text }: { text?: string }) => <FieldError className="brutal-error">{text}</FieldError>;
const Lab = ({ text }: { text?: string }) => (text ? <Label className="brutal-label brutal-tab">{text}</Label> : null);

const common = (p: {
  isDisabled?: boolean;
  isReadOnly?: boolean;
  isRequired?: boolean;
  isInvalid?: boolean;
  name?: string;
  'aria-label'?: string;
}) => ({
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
      className="brutal-field brutal-tf brutal-select"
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
      <Lab text={label} />
      <Button className="brutal-box brutal-select__btn">
        <SelectValue className="brutal-select__value" />
        <span className="brutal-cell brutal-cell--btn brutal-select__chev" aria-hidden>
          <Icon name="chevronDown" size={20} />
        </span>
      </Button>
      <Desc text={description} />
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
      className="brutal-field brutal-tf brutal-combo"
      selectedKey={selectedKey}
      defaultSelectedKey={defaultSelectedKey}
      onSelectionChange={(k) => onSelectionChange?.(k as never)}
      inputValue={inputValue}
      onInputChange={onInputChange}
      allowsCustomValue={allowsCustomValue}
      {...common(rest)}
    >
      <Lab text={label} />
      <Group className="brutal-box">
        <Input className="brutal-input" placeholder={placeholder} />
        <Button className="brutal-cell brutal-cell--btn" aria-label="Show options">
          <Icon name="chevronDown" size={20} />
        </Button>
      </Group>
      <Desc text={description} />
      <Err text={errorMessage} />
      <PickList items={items} />
    </RComboBox>
  );
}

const Segments = ({ slot }: { slot?: 'start' | 'end' }) => (
  <DateInput className="brutal-dateinput" slot={slot}>
    {(seg) => <DateSegment segment={seg} className="brutal-seg-date" />}
  </DateInput>
);

function DatePicker({ label, description, errorMessage, value, defaultValue, onChange, minValue, maxValue, granularity, ...rest }: DatePickerProps) {
  return (
    <RDatePicker
      className="brutal-field brutal-tf brutal-datepicker"
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      minValue={minValue}
      maxValue={maxValue}
      granularity={granularity}
      {...common(rest)}
    >
      <Lab text={label} />
      <Group className="brutal-box">
        <Segments />
        <Button className="brutal-cell brutal-cell--btn" aria-label="Open calendar">
          <Icon name="calendar" size={20} />
        </Button>
      </Group>
      <Desc text={description} />
      <Err text={errorMessage} />
      <Popover className="brutal-pk-pop brutal-pk-pop--cal" offset={6}>
        <Dialog className="brutal-cal-dialog">
          <RCalendar className="brutal-cal">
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
      className="brutal-field brutal-tf brutal-datepicker brutal-daterange"
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      minValue={minValue}
      maxValue={maxValue}
      {...common(rest)}
    >
      <Lab text={label} />
      <Group className="brutal-box">
        <Segments slot="start" />
        <span className="brutal-daterange__sep" aria-hidden>
          →
        </span>
        <Segments slot="end" />
        <Button className="brutal-cell brutal-cell--btn" aria-label="Open calendar">
          <Icon name="calendar" size={20} />
        </Button>
      </Group>
      <Desc text={description} />
      <Err text={errorMessage} />
      <Popover className="brutal-pk-pop brutal-pk-pop--cal" offset={6}>
        <Dialog className="brutal-cal-dialog">
          <RangeCalendar className="brutal-cal brutal-cal--range">
            <CalendarBody />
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
        className="brutal-cal brutal-cal--range brutal-cal--standalone"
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
      className="brutal-cal brutal-cal--standalone"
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
      className="brutal-field brutal-tf brutal-timefield"
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      hourCycle={hourCycle}
      {...common(rest)}
    >
      <Lab text={label} />
      <Group className="brutal-box">
        <span className="brutal-cell brutal-cell--icon">
          <Icon name="clock" size={20} />
        </span>
        <Segments />
      </Group>
      <Desc text={description} />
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
    <RColorPicker
      value={safe(value)}
      defaultValue={safe(defaultValue) ?? parseColor('#3B82F6')}
      onChange={(c) => onChange?.(c.toString('hex'))}
    >
      <div className="brutal-color">
        {label && <span className="brutal-label brutal-tab">{label}</span>}
        <div className="brutal-color__frame">
          <ColorArea className="brutal-color__area" colorSpace="hsb" xChannel="saturation" yChannel="brightness" aria-label="Saturation and brightness">
            <ColorThumb className="brutal-color__thumb" />
          </ColorArea>
          <ColorSlider className="brutal-color__slider" colorSpace="hsb" channel="hue" aria-label="Hue">
            <SliderTrack className="brutal-color__track">
              <ColorThumb className="brutal-color__thumb brutal-color__thumb--bar" />
            </SliderTrack>
          </ColorSlider>
          <div className="brutal-color__hex">
            <ColorSwatch className="brutal-color__now" />
            <ColorField className="brutal-color__field" aria-label="Hex color">
              <Input className="brutal-input brutal-color__input" />
            </ColorField>
          </div>
          {swatches && swatches.length > 0 && (
            <ColorSwatchPicker className="brutal-color__swatches" aria-label="Preset colors">
              {swatches.map((s) => (
                <ColorSwatchPickerItem key={s} color={s} className="brutal-color__sw">
                  <ColorSwatch className="brutal-color__sw-fill" />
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
