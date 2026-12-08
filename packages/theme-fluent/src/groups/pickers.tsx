'use client';
import { useRef, useState } from 'react';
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
  DialogTrigger,
  Group,
  Input,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  RangeCalendar,
  Select as RSelect,
  SelectValue,
  SliderTrack,
  TimeField as RTimeField,
  parseColor,
} from 'react-aria-components';
import { Time } from '@internationalized/date';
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
import { Desc, Err, Lab } from '../lib/text-input-parts';
import { CalendarBody, PickList } from '../lib/pickers-parts';

// Fluent 2: Select, ComboBox, DatePicker, DateRangePicker, Calendar, TimeField, ColorPicker.
// Styles in ../styles/pickers.css; field chrome (.fluent-ctl) is shared with text-input.css.
//   Select          -> v9 Dropdown (button-styled control, Listbox popup, leading check on the selected option)
//   ComboBox        -> v9 Combobox (input + expand icon)
//   DatePicker      -> v9 DatePicker (Input with calendar icon, Calendar in a popover surface)
//   DateRangePicker -> same, two date inputs (Fluent v9 has no range picker)
//   Calendar        -> v9 Calendar (react-calendar-compat metrics: 196px grid, 28px rows, 24px day buttons)
//   TimeField       -> v9 TimePicker (Combobox with Clock icon; list of 30-minute times) with typed segments
//   ColorPicker     -> v9 ColorPicker (ColorArea + hue ColorSlider + hex Input + Swatches)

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
      className="fluent-field fluent-tf fluent-select"
      selectedKey={selectedKey}
      defaultSelectedKey={defaultSelectedKey}
      onSelectionChange={(k) => onSelectionChange?.(k as never)}
      placeholder={placeholder ?? 'Select an option'}
      isDisabled={rest.isDisabled}
      isRequired={rest.isRequired}
      isInvalid={rest.isInvalid}
      name={rest.name}
      aria-label={rest['aria-label']}
    >
      <Lab text={label} required={rest.isRequired} />
      <Button className="fluent-ctl fluent-ctl--btn">
        {/* v9 Dropdown shows the option text only, never its icon or description */}
        <SelectValue className="fluent-ctl__value">{({ selectedText, defaultChildren, isPlaceholder }) => (isPlaceholder ? defaultChildren : selectedText)}</SelectValue>
        <span className="fluent-ctl__expand fluent-icon" aria-hidden>
          <Icon name="chevronDown" size={20} />
        </span>
      </Button>
      <Err text={errorMessage} />
      <Desc text={description} />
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
      className="fluent-field fluent-tf fluent-combo"
      selectedKey={selectedKey}
      defaultSelectedKey={defaultSelectedKey}
      onSelectionChange={(k) => onSelectionChange?.(k as never)}
      inputValue={inputValue}
      onInputChange={onInputChange}
      allowsCustomValue={allowsCustomValue}
      menuTrigger="focus"
      {...common(rest)}
    >
      <Lab text={label} required={rest.isRequired} />
      <Group className="fluent-ctl fluent-ctl--combo">
        <Input className="fluent-ctl__input" placeholder={placeholder} />
        <Button className="fluent-ctl__expand fluent-icon" aria-label="Show options">
          <Icon name="chevronDown" size={20} />
        </Button>
      </Group>
      <Err text={errorMessage} />
      <Desc text={description} />
      <PickList items={items} />
    </RComboBox>
  );
}

const Segments = ({ slot }: { slot?: 'start' | 'end' }) => (
  <DateInput className="fluent-dateinput" slot={slot}>
    {(seg) => <DateSegment segment={seg} className="fluent-dseg" />}
  </DateInput>
);

const CalIcon = () => (
  <Button className="fluent-ctl__content fluent-ctl__action fluent-icon" aria-label="Open calendar">
    <Icon name="calendar" size={20} />
  </Button>
);

function DatePicker({ label, description, errorMessage, value, defaultValue, onChange, minValue, maxValue, granularity, ...rest }: DatePickerProps) {
  return (
    <RDatePicker
      className="fluent-field fluent-tf fluent-datepicker"
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      minValue={minValue}
      maxValue={maxValue}
      granularity={granularity}
      {...common(rest)}
    >
      <Lab text={label} required={rest.isRequired} />
      <Group className="fluent-ctl fluent-ctl--date">
        <Segments />
        <CalIcon />
      </Group>
      <Err text={errorMessage} />
      <Desc text={description} />
      <Popover className="fluent-pop fluent-pop--cal" offset={2} placement="bottom start">
        <Dialog className="fluent-cal-dialog">
          <RCalendar className="fluent-cal">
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
      className="fluent-field fluent-tf fluent-datepicker"
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      minValue={minValue}
      maxValue={maxValue}
      {...common(rest)}
    >
      <Lab text={label} required={rest.isRequired} />
      <Group className="fluent-ctl fluent-ctl--date">
        <Segments slot="start" />
        <span className="fluent-dateinput__sep" aria-hidden>
          –
        </span>
        <Segments slot="end" />
        <CalIcon />
      </Group>
      <Err text={errorMessage} />
      <Desc text={description} />
      <Popover className="fluent-pop fluent-pop--cal" offset={2} placement="bottom start">
        <Dialog className="fluent-cal-dialog">
          <RangeCalendar className="fluent-cal fluent-cal--range">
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
        className="fluent-cal fluent-cal--range"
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
      className="fluent-cal"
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

// v9 TimePicker lists a time every 30 minutes (default increment); freeform entry stays in the segments.
const TIME_STEP = 30;
const slots = Array.from({ length: (24 * 60) / TIME_STEP }, (_, i) => i * TIME_STEP);

function TimeField({ label, description, errorMessage, value, defaultValue, onChange, hourCycle, ...rest }: TimeFieldProps) {
  const [inner, setInner] = useState<Time | null>(defaultValue ?? null);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const v = value !== undefined ? value : inner;
  const set = (t: Time | null) => {
    setInner(t);
    onChange?.(t);
  };
  const fmt = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit', ...(hourCycle ? { hour12: hourCycle === 12 } : {}) });
  const current = v ? v.hour * 60 + v.minute : null;
  return (
    <RTimeField
      className="fluent-field fluent-tf fluent-timefield"
      value={v}
      onChange={set}
      hourCycle={hourCycle}
      {...common(rest)}
    >
      <Lab text={label} required={rest.isRequired} />
      <Group className="fluent-ctl fluent-ctl--date" ref={ref}>
        <Segments />
        <DialogTrigger isOpen={open} onOpenChange={setOpen}>
          <Button className="fluent-ctl__content fluent-ctl__action fluent-icon" aria-label="Show times" isDisabled={rest.isDisabled || rest.isReadOnly}>
            <Icon name="clock" size={20} />
          </Button>
          <Popover className="fluent-pop" offset={2} placement="bottom start" triggerRef={ref}>
            <ListBox
              className="fluent-listbox fluent-listbox--time"
              aria-label="Times"
              autoFocus
              selectionMode="single"
              selectedKeys={current !== null && current % TIME_STEP === 0 ? [current] : []}
              onSelectionChange={(keys) => {
                const k = keys === 'all' ? null : [...keys][0];
                if (k !== null && k !== undefined) {
                  set(new Time(Math.floor(Number(k) / 60), Number(k) % 60));
                  setOpen(false);
                }
              }}
            >
              {slots.map((m) => (
                <ListBoxItem key={m} id={m} textValue={fmt.format(new Date(2000, 0, 1, Math.floor(m / 60), m % 60))} className="fluent-opt">
                  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden className="fluent-opt__check">
                    <path d="M13.86 3.66a.5.5 0 0 1-.02.7l-7.93 7.48a.6.6 0 0 1-.84-.02L2.4 9.1a.5.5 0 1 1 .72-.7l2.4 2.44 7.65-7.2a.5.5 0 0 1 .7.02z" fill="currentColor" />
                  </svg>
                  <span className="fluent-opt__text">{fmt.format(new Date(2000, 0, 1, Math.floor(m / 60), m % 60))}</span>
                </ListBoxItem>
              ))}
            </ListBox>
          </Popover>
        </DialogTrigger>
      </Group>
      <Err text={errorMessage} />
      <Desc text={description} />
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
    <RColorPicker value={safe(value)} defaultValue={safe(defaultValue) ?? parseColor('#0F6CBD')} onChange={(c) => onChange?.(c.toString('hex'))}>
      <div className="fluent-color" role="group" aria-label={label ?? 'Color'}>
        {label && <span className="fluent-field__label">{label}</span>}
        <ColorArea className="fluent-color__area" colorSpace="hsb" xChannel="saturation" yChannel="brightness" aria-label="Saturation and brightness">
          <ColorThumb className="fluent-color__thumb" />
        </ColorArea>
        <ColorSlider className="fluent-color__slider" colorSpace="hsb" channel="hue" aria-label="Hue">
          <SliderTrack className="fluent-color__track">
            <ColorThumb className="fluent-color__thumb" />
          </SliderTrack>
        </ColorSlider>
        <div className="fluent-color__row">
          <ColorSwatch className="fluent-color__now" aria-label="Current color" />
          <ColorField className="fluent-field fluent-color__hex" aria-label="Hex color">
            <Label className="fluent-field__label">Hex</Label>
            <div className="fluent-ctl">
              <Input className="fluent-ctl__input" />
            </div>
          </ColorField>
        </div>
        {swatches && swatches.length > 0 && (
          <ColorSwatchPicker className="fluent-color__swatches" aria-label="Preset colors">
            {swatches.map((s) => (
              <ColorSwatchPickerItem key={s} color={s} className="fluent-color__sw">
                <ColorSwatch className="fluent-color__sw-fill" />
              </ColorSwatchPickerItem>
            ))}
          </ColorSwatchPicker>
        )}
      </div>
    </RColorPicker>
  );
}

export const pickers: Partial<ThemeComponents> = { Select, ComboBox, DatePicker, DateRangePicker, Calendar, TimeField, ColorPicker };
