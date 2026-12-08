'use client';
import type { ReactNode } from 'react';
import {
  Checkbox as RCheckbox,
  CheckboxGroup as RCheckboxGroup,
  Radio,
  RadioGroup as RRadioGroup,
  Slider as RSlider,
  SliderOutput,
  SliderThumb,
  SliderTrack,
  Switch as RSwitch,
  Label,
} from 'react-aria-components';
import type {
  CheckboxGroupProps,
  CheckboxProps,
  RadioGroupProps,
  SliderProps,
  SwitchProps,
  ThemeComponents,
} from '@shapeshift/core';
import { FieldFoot, FieldHead, cx } from '../lib/parts';

// Brutal: Switch, Checkbox, CheckboxGroup, RadioGroup, Slider.
// Styles for this group live in ../styles/selection.css.

function Switch({ children, isSelected, defaultSelected, onChange, isDisabled, name }: SwitchProps) {
  return (
    <RSwitch
      className="brutal-switch"
      isSelected={isSelected}
      defaultSelected={defaultSelected}
      onChange={onChange}
      isDisabled={isDisabled}
      name={name}
    >
      <span className="brutal-switch__track" aria-hidden>
        <span className="brutal-switch__on">ON</span>
        <span className="brutal-switch__off">OFF</span>
        <span className="brutal-switch__thumb" />
      </span>
      {children && <span className="brutal-switch__label">{children}</span>}
    </RSwitch>
  );
}

function CheckBox() {
  return (
    <span className="brutal-check__box" aria-hidden>
      <svg viewBox="0 0 24 24">
        <path className="brutal-check__tick" d="M5 12.5l5 5L19.5 6.5" />
        <path className="brutal-check__dash" d="M6 12h12" />
      </svg>
    </span>
  );
}

function CheckItem({
  children,
  description,
  ...rest
}: CheckboxProps & { description?: string; isDisabled?: boolean }) {
  return (
    <RCheckbox className="brutal-check" {...rest}>
      <CheckBox />
      {(children || description) && (
        <span className="brutal-check__text">
          {children && <span className="brutal-check__label">{children}</span>}
          {description && <span className="brutal-description">{description}</span>}
        </span>
      )}
    </RCheckbox>
  );
}

function Checkbox(props: CheckboxProps) {
  return <CheckItem {...props} />;
}

function CheckboxGroup({
  label,
  description,
  errorMessage,
  options,
  orientation = 'vertical',
  ...rest
}: CheckboxGroupProps) {
  return (
    <RCheckboxGroup className="brutal-field" {...rest}>
      <FieldHead label={label} description={description} />
      <div className="brutal-options" data-orientation={orientation}>
        {options.map((o) => (
          <CheckItem key={o.value} value={o.value} isDisabled={o.isDisabled} description={o.description}>
            {o.label}
          </CheckItem>
        ))}
      </div>
      <FieldFoot errorMessage={errorMessage} />
    </RCheckboxGroup>
  );
}

function RadioGroup({
  label,
  description,
  errorMessage,
  options,
  orientation = 'vertical',
  ...rest
}: RadioGroupProps) {
  return (
    <RRadioGroup className="brutal-field" orientation={orientation} {...rest}>
      <FieldHead label={label} description={description} />
      <div className="brutal-radios" data-orientation={orientation}>
        {options.map((o) => (
          <Radio key={o.value} value={o.value} isDisabled={o.isDisabled} className="brutal-radio">
            <span className="brutal-radio__dot" aria-hidden />
            <span className="brutal-radio__text">
              <span className="brutal-radio__label">{o.label}</span>
              {o.description && <span className="brutal-description">{o.description}</span>}
            </span>
          </Radio>
        ))}
      </div>
      <FieldFoot errorMessage={errorMessage} />
    </RRadioGroup>
  );
}

/**
 * Tick marks for every step. shortcut: more than 101 ticks are skipped (the slider
 * stays fully usable), raise the cap if a design needs denser scales.
 */
function Ticks({ min, max, step, vertical }: { min: number; max: number; step: number; vertical: boolean }) {
  const count = Math.floor((max - min) / step) + 1;
  if (!(count > 1) || count > 101) return null;
  const major = count > 21 ? 10 : 5;
  const ticks: ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const pct = ((i * step) / (max - min)) * 100;
    const big = i === 0 || i === count - 1 || i % major === 0;
    ticks.push(
      <i
        key={i}
        className={cx('brutal-slider__tick', big && 'brutal-slider__tick--major')}
        style={vertical ? { bottom: `${pct}%` } : { insetInlineStart: `${pct}%` }}
      />,
    );
  }
  return (
    <div className="brutal-slider__ticks" aria-hidden>
      {ticks}
    </div>
  );
}

function Slider({
  label,
  value,
  defaultValue,
  onChange,
  minValue = 0,
  maxValue = 100,
  step = 1,
  showTicks,
  showValue,
  formatOptions,
  isDisabled,
  iconStart,
  iconEnd,
  orientation = 'horizontal',
  'aria-label': ariaLabel,
}: SliderProps) {
  const vertical = orientation === 'vertical';
  return (
    <RSlider
      className="brutal-slider"
      value={value as number | number[] | undefined}
      defaultValue={defaultValue as number | number[] | undefined}
      onChange={onChange}
      minValue={minValue}
      maxValue={maxValue}
      step={step}
      formatOptions={formatOptions}
      isDisabled={isDisabled}
      orientation={orientation}
      aria-label={ariaLabel}
    >
      {(label || showValue) && (
        <div className="brutal-slider__head">
          {label && <Label className="brutal-label">{label}</Label>}
          {showValue && (
            <SliderOutput className="brutal-slider__out">
              {({ state }) => state.values.map((_, i) => state.getThumbValueLabel(i)).join(' – ')}
            </SliderOutput>
          )}
        </div>
      )}
      <div className="brutal-slider__body">
        {iconStart && <span className="brutal-slider__icon">{iconStart}</span>}
        <div className="brutal-slider__main">
          <SliderTrack className="brutal-slider__track">
            {({ state }) => {
              const n = state.values.length;
              const start = n > 1 ? state.getThumbPercent(0) * 100 : 0;
              const end = state.getThumbPercent(n - 1) * 100;
              return (
                <>
                  <div
                    className={cx('brutal-slider__fill', n > 1 && 'brutal-slider__fill--range')}
                    style={
                      vertical
                        ? { bottom: `${start}%`, height: `${end - start}%` }
                        : { insetInlineStart: `${start}%`, width: `${end - start}%` }
                    }
                  />
                  {state.values.map((_, i) => (
                    <SliderThumb key={i} index={i} className="brutal-slider__thumb">
                      <span className="brutal-slider__grip" aria-hidden />
                    </SliderThumb>
                  ))}
                </>
              );
            }}
          </SliderTrack>
          {showTicks && <Ticks min={minValue} max={maxValue} step={step} vertical={vertical} />}
        </div>
        {iconEnd && <span className="brutal-slider__icon">{iconEnd}</span>}
      </div>
    </RSlider>
  );
}

export const selection: Partial<ThemeComponents> = { Switch, Checkbox, CheckboxGroup, RadioGroup, Slider };
