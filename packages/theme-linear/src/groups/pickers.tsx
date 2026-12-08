'use client';
import { useContext } from 'react';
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
  DatePickerStateContext,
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
import { getLocalTimeZone, today } from '@internationalized/date';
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
import { CalendarBody, LABEL_COLORS, PickList } from '../lib/pickers-parts';

// Linear: Select, ComboBox, DatePicker, DateRangePicker, Calendar, TimeField, ColorPicker.
// Styles in ../styles/pickers.css. Field chrome (.ln-box, .ln-input) is shared with text-input.css.
// Select keeps RAC's native type-ahead (typing jumps to the matching option), which is how Linear's
// compact property dropdowns behave; Linear's own search row appears with ComboBox.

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
      className="ln-field ln-tf ln-select"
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
      <FieldHead label={label} />
      <Button className="ln-focusable ln-box ln-select__btn">
        <SelectValue className="ln-select__value" />
        <span className="ln-box__chev" aria-hidden>
          <Icon name="chevronDown" size={14} />
        </span>
      </Button>
      <FieldHead description={description} />
      <FieldFoot errorMessage={errorMessage} />
      <PickList items={items} />
    </RSelect>
  );
}

function ComboBox({ label, description, errorMessage, items, selectedKey, defaultSelectedKey, onSelectionChange, inputValue, onInputChange, placeholder, allowsCustomValue, ...rest }: ComboBoxProps) {
  return (
    <RComboBox
      className="ln-field ln-tf ln-combo"
      selectedKey={selectedKey}
      defaultSelectedKey={defaultSelectedKey}
      onSelectionChange={(k) => onSelectionChange?.(k as never)}
      inputValue={inputValue}
      onInputChange={onInputChange}
      allowsCustomValue={allowsCustomValue}
      {...common(rest)}
    >
      <FieldHead label={label} />
      <Group className="ln-box">
        <Input className="ln-input" placeholder={placeholder} />
        <Button className="ln-focusable ln-box__btn" aria-label="Show options">
          <Icon name="chevronDown" size={14} />
        </Button>
      </Group>
      <FieldHead description={description} />
      <FieldFoot errorMessage={errorMessage} />
      <PickList items={items} />
    </RComboBox>
  );
}

const Segments = ({ slot }: { slot?: 'start' | 'end' }) => (
  <DateInput className="ln-dateinput" slot={slot}>
    {(seg) => <DateSegment segment={seg} className="ln-seg-date" />}
  </DateInput>
);

/** Linear's due-date shortcuts above the calendar. Sets the picker value through RAC state. */
function Presets() {
  const state = useContext(DatePickerStateContext);
  if (!state) return null;
  const now = today(getLocalTimeZone());
  const presets = [
    { label: 'Today', date: now },
    { label: 'Tomorrow', date: now.add({ days: 1 }) },
    { label: 'In one week', date: now.add({ weeks: 1 }) },
  ];
  return (
    <div className="ln-cal-presets">
      {presets.map((p) => (
        <Button
          key={p.label}
          className="ln-focusable ln-cal-preset"
          onPress={() => {
            state.setValue(p.date);
            state.close();
          }}
        >
          <span>{p.label}</span>
          <span className="ln-cal-preset__hint">{p.date.toDate(getLocalTimeZone()).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
        </Button>
      ))}
    </div>
  );
}

function DatePicker({ label, description, errorMessage, value, defaultValue, onChange, minValue, maxValue, granularity, ...rest }: DatePickerProps) {
  return (
    <RDatePicker
      className="ln-field ln-tf ln-datepicker"
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      minValue={minValue}
      maxValue={maxValue}
      granularity={granularity}
      {...common(rest)}
    >
      <FieldHead label={label} />
      <Group className="ln-box">
        <Segments />
        <Button className="ln-focusable ln-box__btn" aria-label="Open calendar">
          <Icon name="calendar" size={14} />
        </Button>
      </Group>
      <FieldHead description={description} />
      <FieldFoot errorMessage={errorMessage} />
      <Popover className="ln-pk-pop ln-pk-pop--cal" offset={4}>
        <Dialog className="ln-cal-dialog">
          <Presets />
          <RCalendar className="ln-cal">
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
      className="ln-field ln-tf ln-datepicker ln-daterange"
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      minValue={minValue}
      maxValue={maxValue}
      {...common(rest)}
    >
      <FieldHead label={label} />
      <Group className="ln-box">
        <Segments slot="start" />
        <span className="ln-daterange__sep" aria-hidden>
          –
        </span>
        <Segments slot="end" />
        <Button className="ln-focusable ln-box__btn" aria-label="Open calendar">
          <Icon name="calendar" size={14} />
        </Button>
      </Group>
      <FieldHead description={description} />
      <FieldFoot errorMessage={errorMessage} />
      <Popover className="ln-pk-pop ln-pk-pop--cal" offset={4}>
        <Dialog className="ln-cal-dialog">
          <RangeCalendar className="ln-cal ln-cal--range">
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
        className="ln-cal ln-cal--range ln-cal--standalone"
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
      className="ln-cal ln-cal--standalone"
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
    <RTimeField className="ln-field ln-tf ln-timefield" value={value} defaultValue={defaultValue} onChange={onChange} hourCycle={hourCycle} {...common(rest)}>
      <FieldHead label={label} />
      <Group className="ln-box">
        <span className="ln-box__icon">
          <Icon name="clock" size={14} />
        </span>
        <Segments />
      </Group>
      <FieldHead description={description} />
      <FieldFoot errorMessage={errorMessage} />
    </RTimeField>
  );
}

/** Linear's label colour picker: a row of round swatches, then a custom colour well. */
function ColorPicker({ label, value, defaultValue, onChange, swatches }: ColorPickerProps) {
  const safe = (c?: string) => {
    try {
      return c ? parseColor(c) : undefined;
    } catch {
      return undefined;
    }
  };
  const presets = swatches && swatches.length > 0 ? swatches : LABEL_COLORS;
  return (
    <RColorPicker value={safe(value)} defaultValue={safe(defaultValue) ?? parseColor(LABEL_COLORS[5])} onChange={(c) => onChange?.(c.toString('hex'))}>
      <div className="ln-color">
        {label && <span className="ln-label">{label}</span>}
        <div className="ln-color__panel">
          <ColorSwatchPicker className="ln-color__swatches" aria-label="Colors">
            {presets.map((s) => (
              <ColorSwatchPickerItem key={s} color={s} className="ln-focusable ln-color__sw">
                <ColorSwatch className="ln-color__sw-fill" />
              </ColorSwatchPickerItem>
            ))}
          </ColorSwatchPicker>
          <div className="ln-color__custom">
            <ColorArea className="ln-color__area" colorSpace="hsb" xChannel="saturation" yChannel="brightness" aria-label="Saturation and brightness">
              <ColorThumb className="ln-color__thumb" />
            </ColorArea>
            <ColorSlider className="ln-color__slider" colorSpace="hsb" channel="hue" aria-label="Hue">
              <SliderTrack className="ln-color__track">
                <ColorThumb className="ln-color__thumb ln-color__thumb--bar" />
              </SliderTrack>
            </ColorSlider>
            <div className="ln-color__hex">
              <ColorSwatch className="ln-color__now" />
              <ColorField className="ln-color__field" aria-label="Hex color">
                <Input className="ln-input ln-color__input" />
              </ColorField>
            </div>
          </div>
        </div>
      </div>
    </RColorPicker>
  );
}

export const pickers: Partial<ThemeComponents> = { Select, ComboBox, DatePicker, DateRangePicker, Calendar, TimeField, ColorPicker };
