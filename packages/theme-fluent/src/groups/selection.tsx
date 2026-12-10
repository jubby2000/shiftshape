'use client';
import type { CSSProperties, ReactNode } from 'react';
import {
  Checkbox as RCheckbox,
  CheckboxGroup as RCheckboxGroup,
  FieldError,
  Label,
  Radio,
  RadioGroup as RRadioGroup,
  Slider as RSlider,
  SliderOutput,
  SliderThumb,
  SliderTrack,
  Switch as RSwitch,
  Text,
} from 'react-aria-components';
import type { CheckboxGroupProps, CheckboxProps, RadioGroupProps, SliderProps, SwitchProps, ThemeComponents } from '@shiftshape/core';

// Fluent 2: Switch, Checkbox, CheckboxGroup, RadioGroup, Slider. Styles in ../styles/selection.css.
const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(' ');

function Switch({ children, isSelected, defaultSelected, onChange, isDisabled, name }: SwitchProps) {
  return (
    <RSwitch className="fluent-switch fluent-focus" isSelected={isSelected} defaultSelected={defaultSelected} onChange={onChange} isDisabled={isDisabled} name={name}>
      <span className="fluent-switch__track" aria-hidden>
        <span className="fluent-switch__thumb" />
      </span>
      {children && <span className="fluent-switch__label">{children}</span>}
    </RSwitch>
  );
}

const Check = () => (
  <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden className="fluent-checkbox__mark">
    <path d="M9.76 3.2c.3.29.32.76.04 1.06l-4.25 4.5a.75.75 0 0 1-1.08.02L2.22 6.53a.75.75 0 0 1 1.06-1.06l1.7 1.7 3.72-3.93a.75.75 0 0 1 1.06-.04z" fill="currentColor" />
  </svg>
);

function Checkbox({ children, isSelected, defaultSelected, isIndeterminate, isInvalid, isDisabled, onChange, value }: CheckboxProps) {
  return (
    <RCheckbox
      className="fluent-checkbox fluent-focus"
      isSelected={isSelected}
      defaultSelected={defaultSelected}
      isIndeterminate={isIndeterminate}
      isInvalid={isInvalid}
      isDisabled={isDisabled}
      onChange={onChange}
      value={value}
    >
      {({ isSelected: sel, isIndeterminate: mixed }) => (
        <>
          <span className="fluent-checkbox__box" aria-hidden>
            {mixed ? <span className="fluent-checkbox__mixed" /> : sel ? <Check /> : null}
          </span>
          {children && <span className="fluent-checkbox__label">{children}</span>}
        </>
      )}
    </RCheckbox>
  );
}

function FieldHead({ label, description, isRequired }: { label?: string; description?: string; isRequired?: boolean }) {
  return (
    <>
      {label && (
        <Label className="fluent-field__label" data-required={isRequired || undefined}>
          {label}
        </Label>
      )}
      {description && (
        <Text slot="description" className="fluent-field__hint">
          {description}
        </Text>
      )}
    </>
  );
}

function FieldFoot({ errorMessage }: { errorMessage?: string }) {
  return <FieldError className="fluent-field__error">{errorMessage}</FieldError>;
}

function CheckboxGroup({ label, description, errorMessage, options, orientation = 'vertical', isRequired, ...rest }: CheckboxGroupProps) {
  return (
    <RCheckboxGroup className="fluent-field" isRequired={isRequired} {...rest}>
      <FieldHead label={label} description={description} isRequired={isRequired} />
      <div className="fluent-options" data-orientation={orientation}>
        {options.map((o) => (
          <RCheckbox key={o.value} value={o.value} isDisabled={o.isDisabled} className="fluent-checkbox fluent-focus">
            {({ isSelected }) => (
              <>
                <span className="fluent-checkbox__box" aria-hidden>
                  {isSelected && <Check />}
                </span>
                <span className="fluent-checkbox__label">
                  {o.label}
                  {o.description && <span className="fluent-field__hint fluent-option__hint">{o.description}</span>}
                </span>
              </>
            )}
          </RCheckbox>
        ))}
      </div>
      <FieldFoot errorMessage={errorMessage} />
    </RCheckboxGroup>
  );
}

function RadioGroup({ label, description, errorMessage, options, orientation = 'vertical', isRequired, ...rest }: RadioGroupProps) {
  return (
    <RRadioGroup className="fluent-field" orientation={orientation} isRequired={isRequired} {...rest}>
      <FieldHead label={label} description={description} isRequired={isRequired} />
      <div className="fluent-options" data-orientation={orientation}>
        {options.map((o) => (
          <Radio key={o.value} value={o.value} isDisabled={o.isDisabled} className="fluent-radio fluent-focus">
            <span className="fluent-radio__dot" aria-hidden />
            <span className="fluent-radio__label">
              {o.label}
              {o.description && <span className="fluent-field__hint fluent-option__hint">{o.description}</span>}
            </span>
          </Radio>
        ))}
      </div>
      <FieldFoot errorMessage={errorMessage} />
    </RRadioGroup>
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
  // Fluent draws steps as 1px gaps cut into the rail (a repeating gradient), not as tick marks.
  const stepPct = (step / (maxValue - minValue)) * 100;
  const trackStyle = showTicks && stepPct > 0 && stepPct < 50 ? ({ '--fl-slider-step': `${stepPct}%` } as CSSProperties) : undefined;
  const icon = (n: ReactNode) => n && <span className="fluent-slider__icon fluent-icon">{n}</span>;
  return (
    <RSlider
      className="fluent-slider"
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
        <div className="fluent-slider__head">
          {label && <Label className="fluent-field__label">{label}</Label>}
          {showValue && <SliderOutput className="fluent-slider__out">{({ state }) => state.values.map((_, i) => state.getThumbValueLabel(i)).join(' – ')}</SliderOutput>}
        </div>
      )}
      <div className="fluent-slider__body">
        {icon(iconStart)}
        <SliderTrack className={cx('fluent-slider__track')} style={trackStyle}>
          {({ state }) => {
            const n = state.values.length;
            const start = n > 1 ? state.getThumbPercent(0) * 100 : 0;
            const end = state.getThumbPercent(n - 1) * 100;
            return (
              <>
                <div className="fluent-slider__rail" aria-hidden>
                  <div
                    className="fluent-slider__fill"
                    style={vertical ? { bottom: `${start}%`, height: `${end - start}%` } : { insetInlineStart: `${start}%`, width: `${end - start}%` }}
                  />
                </div>
                {state.values.map((_, i) => (
                  <SliderThumb key={i} index={i} className="fluent-slider__thumb" />
                ))}
              </>
            );
          }}
        </SliderTrack>
        {icon(iconEnd)}
      </div>
    </RSlider>
  );
}

export const selection: Partial<ThemeComponents> = { Switch, Checkbox, CheckboxGroup, RadioGroup, Slider };
