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

// Geist: Switch (= Geist Toggle), Checkbox, CheckboxGroup, RadioGroup, Slider.
// Styles for this group live in ../styles/selection.css. Sources: vercel.com/geist/toggle, /checkbox,
// /radio, /slider (rendered markup and the site's CSS; numbers are cited in selection.css).

function Switch({ children, isSelected, defaultSelected, onChange, isDisabled, name }: SwitchProps) {
  return (
    <RSwitch
      className="geist-switch"
      isSelected={isSelected}
      defaultSelected={defaultSelected}
      onChange={onChange}
      isDisabled={isDisabled}
      name={name}
    >
      <span className="geist-switch__track" aria-hidden>
        <span className="geist-switch__thumb" />
      </span>
      {children && <span className="geist-switch__label">{children}</span>}
    </RSwitch>
  );
}

function CheckBox() {
  return (
    <span className="geist-check__box" aria-hidden>
      <svg viewBox="0 0 16 16" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path className="geist-check__tick" d="M4 8.4l2.6 2.6L12 5.4" />
        <path className="geist-check__dash" d="M4.5 8h7" />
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
    <RCheckbox className="geist-check" {...rest}>
      <CheckBox />
      {(children || description) && (
        <span className="geist-check__text">
          {children && <span className="geist-check__label">{children}</span>}
          {description && <span className="geist-description">{description}</span>}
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
    <RCheckboxGroup className="geist-field" {...rest}>
      <FieldHead label={label} description={description} />
      <div className="geist-options" data-orientation={orientation}>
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
    <RRadioGroup className="geist-field" orientation={orientation} {...rest}>
      <FieldHead label={label} description={description} />
      <div className="geist-options" data-orientation={orientation}>
        {options.map((o) => (
          <Radio key={o.value} value={o.value} isDisabled={o.isDisabled} className="geist-radio">
            <span className="geist-radio__dot" aria-hidden />
            <span className="geist-radio__text">
              <span className="geist-radio__label">{o.label}</span>
              {o.description && <span className="geist-description">{o.description}</span>}
            </span>
          </Radio>
        ))}
      </div>
      <FieldFoot errorMessage={errorMessage} />
    </RRadioGroup>
  );
}

/** Tick marks for every step. shortcut: more than 101 ticks are skipped (the slider stays usable). */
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
        className={cx('geist-slider__tick', big && 'geist-slider__tick--major')}
        style={vertical ? { bottom: `${pct}%` } : { insetInlineStart: `${pct}%` }}
      />,
    );
  }
  return (
    <div className="geist-slider__ticks" aria-hidden>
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
      className="geist-slider"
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
        <div className="geist-slider__head">
          {label && <Label className="geist-label">{label}</Label>}
          {showValue && (
            <SliderOutput className="geist-slider__out">
              {({ state }) => state.values.map((_, i) => state.getThumbValueLabel(i)).join(' – ')}
            </SliderOutput>
          )}
        </div>
      )}
      <div className="geist-slider__body">
        {iconStart && <span className="geist-slider__icon">{iconStart}</span>}
        <div className="geist-slider__main">
          <SliderTrack className="geist-slider__track">
            {({ state }) => {
              const n = state.values.length;
              const start = n > 1 ? state.getThumbPercent(0) * 100 : 0;
              const end = state.getThumbPercent(n - 1) * 100;
              return (
                <>
                  <div
                    className="geist-slider__fill"
                    style={
                      vertical
                        ? { bottom: `${start}%`, height: `${end - start}%` }
                        : { insetInlineStart: `${start}%`, width: `${end - start}%` }
                    }
                  />
                  {state.values.map((_, i) => (
                    <SliderThumb key={i} index={i} className="geist-slider__thumb" />
                  ))}
                </>
              );
            }}
          </SliderTrack>
          {showTicks && <Ticks min={minValue} max={maxValue} step={step} vertical={vertical} />}
        </div>
        {iconEnd && <span className="geist-slider__icon">{iconEnd}</span>}
      </div>
    </RSlider>
  );
}

export const selection: Partial<ThemeComponents> = { Switch, Checkbox, CheckboxGroup, RadioGroup, Slider };
