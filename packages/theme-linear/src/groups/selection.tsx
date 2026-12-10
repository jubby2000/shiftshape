'use client';
import type { ReactNode } from 'react';
import {
  Checkbox as RCheckbox,
  CheckboxGroup as RCheckboxGroup,
  Label,
  Radio,
  RadioGroup as RRadioGroup,
  Slider as RSlider,
  SliderOutput,
  SliderThumb,
  SliderTrack,
  Switch as RSwitch,
} from 'react-aria-components';
import type { CheckboxGroupProps, CheckboxProps, RadioGroupProps, SliderProps, SwitchProps, ThemeComponents } from '@shiftshape/core';
import { FieldFoot, FieldHead, cx } from '../lib/parts';

// Linear: Switch, Checkbox, CheckboxGroup, RadioGroup, Slider. Styles in ../styles/selection.css.

function Switch({ children, isSelected, defaultSelected, onChange, isDisabled, name }: SwitchProps) {
  return (
    <RSwitch className="ln-focusable ln-switch" isSelected={isSelected} defaultSelected={defaultSelected} onChange={onChange} isDisabled={isDisabled} name={name}>
      <span className="ln-switch__track" aria-hidden>
        <span className="ln-switch__thumb" />
      </span>
      {children && <span className="ln-switch__label">{children}</span>}
    </RSwitch>
  );
}

function CheckItem({ children, description, ...rest }: CheckboxProps & { description?: string }) {
  return (
    <RCheckbox className="ln-focusable ln-check" {...rest}>
      <span className="ln-check__box" aria-hidden>
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path className="ln-check__tick" d="M4.25 8.5l2.4 2.4 5.1-5.6" />
          <path className="ln-check__dash" d="M4.5 8h7" />
        </svg>
      </span>
      {(children || description) && (
        <span className="ln-check__text">
          {children && <span className="ln-check__label">{children}</span>}
          {description && <span className="ln-description">{description}</span>}
        </span>
      )}
    </RCheckbox>
  );
}

function Checkbox(props: CheckboxProps) {
  return <CheckItem {...props} />;
}

function CheckboxGroup({ label, description, errorMessage, options, orientation = 'vertical', ...rest }: CheckboxGroupProps) {
  return (
    <RCheckboxGroup className="ln-field" {...rest}>
      <FieldHead label={label} description={description} />
      <div className="ln-options" data-orientation={orientation}>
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

function RadioGroup({ label, description, errorMessage, options, orientation = 'vertical', ...rest }: RadioGroupProps) {
  return (
    <RRadioGroup className="ln-field" orientation={orientation} {...rest}>
      <FieldHead label={label} description={description} />
      <div className="ln-options" data-orientation={orientation}>
        {options.map((o) => (
          <Radio key={o.value} value={o.value} isDisabled={o.isDisabled} className="ln-focusable ln-radio">
            <span className="ln-radio__dot" aria-hidden />
            <span className="ln-check__text">
              <span className="ln-check__label">{o.label}</span>
              {o.description && <span className="ln-description">{o.description}</span>}
            </span>
          </Radio>
        ))}
      </div>
      <FieldFoot errorMessage={errorMessage} />
    </RRadioGroup>
  );
}

/** Tick marks at every step. shortcut: more than 101 ticks are skipped (the slider still works). */
function Ticks({ min, max, step, vertical }: { min: number; max: number; step: number; vertical: boolean }) {
  const count = Math.floor((max - min) / step) + 1;
  if (!(count > 1) || count > 101) return null;
  const major = count > 21 ? 10 : 5;
  const ticks: ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const pct = ((i * step) / (max - min)) * 100;
    const big = i === 0 || i === count - 1 || i % major === 0;
    ticks.push(<i key={i} className={cx('ln-slider__tick', big && 'ln-slider__tick--major')} style={vertical ? { bottom: `${pct}%` } : { insetInlineStart: `${pct}%` }} />);
  }
  return (
    <div className="ln-slider__ticks" aria-hidden>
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
      className="ln-slider"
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
        <div className="ln-slider__head">
          {label && <Label className="ln-label">{label}</Label>}
          {showValue && (
            <SliderOutput className="ln-slider__out">{({ state }) => state.values.map((_, i) => state.getThumbValueLabel(i)).join(' – ')}</SliderOutput>
          )}
        </div>
      )}
      <div className="ln-slider__body">
        {iconStart && <span className="ln-slider__icon">{iconStart}</span>}
        <div className="ln-slider__main">
          <SliderTrack className="ln-slider__track">
            {({ state }) => {
              const n = state.values.length;
              const start = n > 1 ? state.getThumbPercent(0) * 100 : 0;
              const end = state.getThumbPercent(n - 1) * 100;
              return (
                <>
                  <div className="ln-slider__fill" style={vertical ? { bottom: `${start}%`, height: `${end - start}%` } : { insetInlineStart: `${start}%`, width: `${end - start}%` }} />
                  {state.values.map((_, i) => (
                    <SliderThumb key={i} index={i} className="ln-slider__thumb" />
                  ))}
                </>
              );
            }}
          </SliderTrack>
          {showTicks && <Ticks min={minValue} max={maxValue} step={step} vertical={vertical} />}
        </div>
        {iconEnd && <span className="ln-slider__icon">{iconEnd}</span>}
      </div>
    </RSlider>
  );
}

export const selection: Partial<ThemeComponents> = { Switch, Checkbox, CheckboxGroup, RadioGroup, Slider };
