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
import type { CheckboxGroupProps, CheckboxProps, RadioGroupProps, SliderProps, SwitchProps, ThemeComponents } from '@shapeshift/core';
import { FieldFoot, FieldHead } from '../lib/parts';

// Polaris: Switch, Checkbox, CheckboxGroup (ChoiceList allowMultiple), RadioGroup (ChoiceList),
// Slider (RangeSlider). Styles in ../styles/selection.css.

/**
 * Polaris has no Switch in polaris-react. This follows the toggle in current Shopify admin
 * (Polaris web components `s-switch`): a 36x20 track, grey when off, the brand fill when on, a white
 * round thumb with shadow-200. There is no published token source for it; sizes are measured
 * from admin settings screens.
 */
function Switch({ children, isSelected, defaultSelected, onChange, isDisabled, name }: SwitchProps) {
  return (
    <RSwitch className="polaris-switch" isSelected={isSelected} defaultSelected={defaultSelected} onChange={onChange} isDisabled={isDisabled} name={name}>
      <span className="polaris-switch__track" aria-hidden>
        <span className="polaris-switch__thumb" />
      </span>
      {children && <span className="polaris-switch__label">{children}</span>}
    </RSwitch>
  );
}

function Mark() {
  return (
    <span className="polaris-check__box" aria-hidden>
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path className="polaris-check__tick" d="M3.8 8.4l2.6 2.6 5.8-6" />
        <path className="polaris-check__dash" d="M4.2 8h7.6" />
      </svg>
    </span>
  );
}

function CheckItem({ children, description, ...rest }: CheckboxProps & { description?: string; isDisabled?: boolean }) {
  return (
    <RCheckbox className="polaris-check" {...rest}>
      <Mark />
      {(children || description) && (
        <span className="polaris-choice__text">
          {children && <span className="polaris-choice__label">{children}</span>}
          {description && <span className="polaris-description">{description}</span>}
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
    <RCheckboxGroup className="polaris-field" {...rest}>
      <FieldHead label={label} description={description} />
      <div className="polaris-choices" data-orientation={orientation}>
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
    <RRadioGroup className="polaris-field" orientation={orientation} {...rest}>
      <FieldHead label={label} description={description} />
      <div className="polaris-choices" data-orientation={orientation}>
        {options.map((o) => (
          <Radio key={o.value} value={o.value} isDisabled={o.isDisabled} className="polaris-radio">
            <span className="polaris-radio__dot" aria-hidden />
            <span className="polaris-choice__text">
              <span className="polaris-choice__label">{o.label}</span>
              {o.description && <span className="polaris-description">{o.description}</span>}
            </span>
          </Radio>
        ))}
      </div>
      <FieldFoot errorMessage={errorMessage} />
    </RRadioGroup>
  );
}

/** Tick marks per step. shortcut: more than 101 ticks are skipped, raise the cap for denser scales. */
function Ticks({ min, max, step, vertical }: { min: number; max: number; step: number; vertical: boolean }) {
  const count = Math.floor((max - min) / step) + 1;
  if (!(count > 1) || count > 101) return null;
  const ticks: ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const pct = ((i * step) / (max - min)) * 100;
    ticks.push(<i key={i} className="polaris-slider__tick" style={vertical ? { bottom: `${pct}%` } : { insetInlineStart: `${pct}%` }} />);
  }
  return (
    <div className="polaris-slider__ticks" aria-hidden>
      {ticks}
    </div>
  );
}

/** Polaris RangeSlider: 4px track, brand-filled progress, 16px brand thumb that grows 1.5x while dragged. */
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
      className="polaris-slider"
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
        <div className="polaris-slider__head">
          {label && <Label className="polaris-label">{label}</Label>}
          {showValue && (
            <SliderOutput className="polaris-slider__out">
              {({ state }) => state.values.map((_, i) => state.getThumbValueLabel(i)).join(' – ')}
            </SliderOutput>
          )}
        </div>
      )}
      <div className="polaris-slider__body">
        {iconStart && <span className="polaris-slider__icon">{iconStart}</span>}
        <div className="polaris-slider__main">
          <SliderTrack className="polaris-slider__track">
            {({ state }) => {
              const n = state.values.length;
              const start = n > 1 ? state.getThumbPercent(0) * 100 : 0;
              const end = state.getThumbPercent(n - 1) * 100;
              return (
                <>
                  <div
                    className="polaris-slider__fill"
                    style={vertical ? { bottom: `${start}%`, height: `${end - start}%` } : { insetInlineStart: `${start}%`, width: `${end - start}%` }}
                  />
                  {state.values.map((_, i) => (
                    <SliderThumb key={i} index={i} className="polaris-slider__thumb" />
                  ))}
                </>
              );
            }}
          </SliderTrack>
          {showTicks && <Ticks min={minValue} max={maxValue} step={step} vertical={vertical} />}
        </div>
        {iconEnd && <span className="polaris-slider__icon">{iconEnd}</span>}
      </div>
    </RSlider>
  );
}

export const selection: Partial<ThemeComponents> = { Switch, Checkbox, CheckboxGroup, RadioGroup, Slider };

