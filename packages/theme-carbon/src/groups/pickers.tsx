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
  ComboBoxStateContext,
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
import { cx } from '../lib/parts';
import { Foot, Head, Invalid, fieldProps, useFieldSize, useLayerAttr } from '../lib/text-input-parts';
import { CalendarBody, PickList } from '../lib/pickers-parts';

// Carbon: Select (Dropdown), ComboBox, DatePicker, DateRangePicker, Calendar (flatpickr, inline),
// TimeField (TimePicker with an AM/PM select), ColorPicker. Styles in ../styles/pickers.css.
// The box, label, helper and requirement classes are shared with text-input.css.

/** Dropdown: list-box field (hover = field-hover), 16px chevron in a 24px target, rotates open. */
function Select({ label, description, errorMessage, items, selectedKey, defaultSelectedKey, onSelectionChange, placeholder, ...rest }: SelectProps) {
  const size = useFieldSize();
  const layer = useLayerAttr();
  return (
    <RSelect
      className="carbon-tf carbon-select"
      data-size={size}
      selectedKey={selectedKey}
      defaultSelectedKey={defaultSelectedKey}
      onSelectionChange={(k) => onSelectionChange?.(k as never)}
      placeholder={placeholder ?? 'Choose an option'}
      isDisabled={rest.isDisabled}
      isRequired={rest.isRequired}
      isInvalid={rest.isInvalid}
      name={rest.name}
      aria-label={rest['aria-label']}
    >
      <Head label={label} />
      <div className="carbon-select__wrap">
        <Button className="carbon-box carbon-select__btn">
          <SelectValue className="carbon-select__value" />
          <Invalid />
          <span className="carbon-chev" aria-hidden>
            <Icon name="chevronDown" size={16} />
          </span>
        </Button>
      </div>
      <Foot description={description} errorMessage={errorMessage} />
      <PickList items={items} layer={layer} />
    </RSelect>
  );
}

/** Clear selection: the 24px list-box__selection button, shown while there is text. */
function Clear({ hidden }: { hidden?: boolean }) {
  const state = useContext(ComboBoxStateContext);
  if (hidden || !state || !state.inputValue) return null;
  return (
    <Button
      className="carbon-clear"
      aria-label="Clear selected item"
      excludeFromTabOrder
      onPress={() => {
        state.setSelectedKey(null);
        state.setInputValue('');
      }}
    >
      <Icon name="close" size={16} />
    </Button>
  );
}

function ComboBox({ label, description, errorMessage, items, selectedKey, defaultSelectedKey, onSelectionChange, inputValue, onInputChange, placeholder, allowsCustomValue, ...rest }: ComboBoxProps) {
  const size = useFieldSize();
  const layer = useLayerAttr();
  return (
    <RComboBox
      className="carbon-tf carbon-combo"
      data-size={size}
      selectedKey={selectedKey}
      defaultSelectedKey={defaultSelectedKey}
      onSelectionChange={(k) => onSelectionChange?.(k as never)}
      inputValue={inputValue}
      onInputChange={onInputChange}
      allowsCustomValue={allowsCustomValue}
      {...fieldProps(rest)}
    >
      <Head label={label} />
      <Group className="carbon-box">
        <Input className="carbon-input" placeholder={placeholder} />
        <Invalid />
        <Clear hidden={rest.isReadOnly || rest.isDisabled} />
        <Button className="carbon-chev-btn" aria-label="Show options">
          <Icon name="chevronDown" size={16} />
        </Button>
      </Group>
      <Foot description={description} errorMessage={errorMessage} />
      <PickList items={items} layer={layer} />
    </RComboBox>
  );
}

const Segments = ({ slot }: { slot?: 'start' | 'end' }) => (
  <DateInput className="carbon-dateinput" slot={slot}>
    {(seg) => <DateSegment segment={seg} className="carbon-seg" />}
  </DateInput>
);

const CalIcon = () => (
  <Button className="carbon-cal-btn" aria-label="Open calendar">
    <Icon name="calendar" size={16} />
  </Button>
);

/** DatePicker: date-picker__input (code-02, 40px) with the calendar icon at the end; flatpickr popover. */
function DatePicker({ label, description, errorMessage, value, defaultValue, onChange, minValue, maxValue, granularity, ...rest }: DatePickerProps) {
  const size = useFieldSize();
  return (
    <RDatePicker
      className="carbon-tf carbon-date"
      data-size={size}
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      minValue={minValue}
      maxValue={maxValue}
      granularity={granularity}
      {...fieldProps(rest)}
    >
      <Head label={label} />
      <Group className="carbon-box">
        <Segments />
        <Invalid />
        <CalIcon />
      </Group>
      <Foot description={description} errorMessage={errorMessage} />
      <Popover className="carbon-cal-pop" offset={0} placement="bottom start">
        <Dialog className="carbon-cal-dialog">
          <RCalendar className="carbon-cal">
            <CalendarBody />
          </RCalendar>
        </Dialog>
      </Popover>
    </RDatePicker>
  );
}

/** Range: two 143.5px inputs one pixel apart (date-picker--range), as flatpickr's range plugin lays them out. */
function DateRangePicker({ label, description, errorMessage, value, defaultValue, onChange, minValue, maxValue, ...rest }: DateRangePickerProps) {
  const size = useFieldSize();
  return (
    <RDateRangePicker
      className="carbon-tf carbon-date carbon-daterange"
      data-size={size}
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      minValue={minValue}
      maxValue={maxValue}
      {...fieldProps(rest)}
    >
      <Head label={label} />
      <Group className="carbon-daterange__pair">
        <div className="carbon-box">
          <Segments slot="start" />
          <span className="carbon-cal-ico" aria-hidden>
            <Icon name="calendar" size={16} />
          </span>
        </div>
        <div className="carbon-box">
          <Segments slot="end" />
          <Invalid />
          <CalIcon />
        </div>
      </Group>
      <Foot description={description} errorMessage={errorMessage} />
      <Popover className="carbon-cal-pop" offset={0} placement="bottom start">
        <Dialog className="carbon-cal-dialog">
          <RangeCalendar className="carbon-cal carbon-cal--range">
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
        className="carbon-cal carbon-cal--range carbon-cal--standalone"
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
      className="carbon-cal carbon-cal--standalone"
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

/**
 * TimePicker: a 78px code-02 input for hh:mm and, in 12-hour mode, the AM/PM select beside it
 * (select-input, 2px gap). RAC renders both as segments of one group; the DateInput is display:contents
 * so the hour, minute and period segments lay out as the two Carbon boxes.
 */
function TimeField({ label, description, errorMessage, value, defaultValue, onChange, hourCycle, ...rest }: TimeFieldProps) {
  const size = useFieldSize();
  return (
    <RTimeField className="carbon-tf carbon-time" data-size={size} value={value} defaultValue={defaultValue} onChange={onChange} hourCycle={hourCycle} {...fieldProps(rest)}>
      <Head label={label} />
      <div className="carbon-time__row">
        <Segments />
      </div>
      <Foot description={description} errorMessage={errorMessage} />
    </RTimeField>
  );
}

const safeColor = (c?: string) => {
  try {
    return c ? parseColor(c) : undefined;
  } catch {
    return undefined;
  }
};

/**
 * Carbon has no colour picker; this is built from its parts: a layer-01 tile (288px, the flatpickr
 * width) with a square saturation/brightness area, a hue rail, a hex TextInput and 24px swatches.
 */
function ColorPicker({ label, value, defaultValue, onChange, swatches }: ColorPickerProps) {
  const size = useFieldSize();
  return (
    <RColorPicker value={safeColor(value)} defaultValue={safeColor(defaultValue) ?? parseColor('#0f62fe')} onChange={(c) => onChange?.(c.toString('hex'))}>
      <div className="carbon-tf carbon-color" data-size={size}>
        {label && <span className="carbon-label">{label}</span>}
        <div className="carbon-color__tile">
          <ColorArea className="carbon-color__area" colorSpace="hsb" xChannel="saturation" yChannel="brightness" aria-label="Saturation and brightness">
            <ColorThumb className="carbon-color__thumb" />
          </ColorArea>
          <ColorSlider className="carbon-color__slider" colorSpace="hsb" channel="hue" aria-label="Hue">
            <SliderTrack className="carbon-color__track">
              <ColorThumb className="carbon-color__thumb carbon-color__thumb--bar" />
            </SliderTrack>
          </ColorSlider>
          <div className="carbon-color__hex">
            <ColorSwatch className="carbon-color__now" />
            <ColorField className="carbon-color__field" aria-label="Hex color">
              <Input className="carbon-input carbon-color__input" />
            </ColorField>
          </div>
          {swatches && swatches.length > 0 && (
            <ColorSwatchPicker className="carbon-color__swatches" aria-label="Preset colors">
              {swatches.map((s) => (
                <ColorSwatchPickerItem key={s} color={s} className={cx('carbon-color__sw')}>
                  <ColorSwatch className="carbon-color__sw-fill" />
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
