'use client';
import { useId, type CSSProperties, type ReactNode } from 'react';
import {
  Switch as RACSwitch,
  Checkbox as RACCheckbox,
  CheckboxGroup as RACCheckboxGroup,
  Radio,
  RadioGroup as RACRadioGroup,
  Slider as RACSlider,
  SliderTrack,
  SliderThumb,
  SliderOutput,
  Label,
  Text,
  FieldError,
} from 'react-aria-components';
import type { ThemeComponents } from '@shapeshift/core';

// Apple: Switch, Checkbox, CheckboxGroup, RadioGroup, Slider.
// Styles for this group live in ../styles/selection.css. iOS and macOS share one DOM;
// the differences (circle vs square checkbox, checkmark-list radios, switch size) are
// CSS driven by the platform tokens in tokens.css, so there is no hydration flash.

/* ------------------------------------------------------------------ Switch */
const Switch: ThemeComponents['Switch'] = ({ children, isSelected, defaultSelected, onChange, isDisabled, name }) => (
  <RACSwitch
    className="glass-switch"
    isSelected={isSelected}
    defaultSelected={defaultSelected}
    onChange={onChange}
    isDisabled={isDisabled}
    name={name}
  >
    <span className="glass-switch__track" aria-hidden>
      <span className="glass-switch__thumb" />
    </span>
    {children && <span className="glass-switch__label">{children}</span>}
  </RACSwitch>
);

/* ---------------------------------------------------------------- Checkbox */
function CheckMark({ indeterminate }: { indeterminate: boolean }) {
  return (
    <svg className="glass-check__mark" viewBox="0 0 14 14" fill="none" aria-hidden focusable="false">
      {indeterminate ? (
        <path d="M3.4 7h7.2" pathLength={1} />
      ) : (
        <path d="M3 7.5l2.9 2.9L11.2 4" pathLength={1} />
      )}
    </svg>
  );
}

function RowText({ label, description, descId }: { label: ReactNode; description?: string; descId?: string }) {
  return (
    <span className="glass-row__text">
      <span className="glass-row__label">{label}</span>
      {description && (
        <span className="glass-row__desc" id={descId}>
          {description}
        </span>
      )}
    </span>
  );
}

const Checkbox: ThemeComponents['Checkbox'] = ({
  children,
  isSelected,
  defaultSelected,
  isIndeterminate,
  isInvalid,
  isDisabled,
  onChange,
  value,
}) => (
  <RACCheckbox
    className="glass-check"
    isSelected={isSelected}
    defaultSelected={defaultSelected}
    isIndeterminate={isIndeterminate}
    isInvalid={isInvalid}
    isDisabled={isDisabled}
    onChange={onChange}
    value={value}
  >
    {({ isIndeterminate: ind }) => (
      <>
        <span className="glass-check__box" aria-hidden>
          <CheckMark indeterminate={ind} />
        </span>
        {children && <span className="glass-row__label">{children}</span>}
      </>
    )}
  </RACCheckbox>
);

/* ------------------------------------------------------------------ groups */
type Option = { value: string; label: string; description?: string; isDisabled?: boolean };

function GroupChrome({
  label,
  description,
  errorMessage,
  orientation,
  children,
}: {
  label?: string;
  description?: string;
  errorMessage?: string;
  orientation: 'vertical' | 'horizontal';
  children: ReactNode;
}) {
  return (
    <>
      {label && <Label className="glass-group__label">{label}</Label>}
      <div className="glass-group__items" data-o={orientation}>
        {children}
      </div>
      {description && (
        <Text slot="description" className="glass-group__desc">
          {description}
        </Text>
      )}
      <FieldError className="glass-group__error">{errorMessage}</FieldError>
    </>
  );
}

function CheckOption({ o }: { o: Option }) {
  const id = useId();
  return (
    <RACCheckbox
      value={o.value}
      isDisabled={o.isDisabled}
      className="glass-check glass-row"
      aria-describedby={o.description ? id : undefined}
    >
      {({ isIndeterminate }) => (
        <>
          <span className="glass-check__box" aria-hidden>
            <CheckMark indeterminate={isIndeterminate} />
          </span>
          <RowText label={o.label} description={o.description} descId={id} />
        </>
      )}
    </RACCheckbox>
  );
}

const CheckboxGroup: ThemeComponents['CheckboxGroup'] = ({
  label,
  description,
  errorMessage,
  options,
  orientation = 'vertical',
  ...rest
}) => (
  <RACCheckboxGroup {...rest} className="glass-group" data-o={orientation}>
    <GroupChrome label={label} description={description} errorMessage={errorMessage} orientation={orientation}>
      {options.map((o) => (
        <CheckOption key={o.value} o={o} />
      ))}
    </GroupChrome>
  </RACCheckboxGroup>
);

function RadioOption({ o }: { o: Option }) {
  const id = useId();
  return (
    <Radio
      value={o.value}
      isDisabled={o.isDisabled}
      className="glass-radio glass-row"
      aria-describedby={o.description ? id : undefined}
    >
      <span className="glass-radio__dot gl-mac-only" aria-hidden />
      <RowText label={o.label} description={o.description} descId={id} />
      <svg className="glass-radio__tick gl-ios-only" viewBox="0 0 20 20" fill="none" aria-hidden focusable="false">
        <path d="M3.8 10.6l4.1 4.1 8.3-9.2" />
      </svg>
    </Radio>
  );
}

const RadioGroup: ThemeComponents['RadioGroup'] = ({
  label,
  description,
  errorMessage,
  options,
  orientation = 'vertical',
  ...rest
}) => (
  <RACRadioGroup {...rest} orientation={orientation} className="glass-group">
    <GroupChrome label={label} description={description} errorMessage={errorMessage} orientation={orientation}>
      {options.map((o) => (
        <RadioOption key={o.value} o={o} />
      ))}
    </GroupChrome>
  </RACRadioGroup>
);

/* ------------------------------------------------------------------ Slider */
const MAX_TICKS = 26;

const Slider: ThemeComponents['Slider'] = ({
  label,
  showTicks,
  showValue,
  iconStart,
  iconEnd,
  orientation = 'horizontal',
  minValue = 0,
  maxValue = 100,
  step = 1,
  ...rest
}) => {
  const count = Math.floor((maxValue - minValue) / step) + 1;
  const stride = Math.max(1, Math.ceil((count - 1) / (MAX_TICKS - 1)));
  const ticks: number[] = [];
  if (showTicks && count > 1) for (let i = 0; i < count; i += stride) ticks.push((i / (count - 1)) * 100);
  return (
    <RACSlider
      {...rest}
      minValue={minValue}
      maxValue={maxValue}
      step={step}
      orientation={orientation}
      className="glass-slider"
    >
      {(label || showValue) && orientation === 'horizontal' && (
        <div className="glass-slider__header">
          {label && <Label className="glass-slider__label">{label}</Label>}
          {showValue && <SliderOutput className="glass-slider__value" />}
        </div>
      )}
      <div className="glass-slider__row">
        {iconStart && <span className="glass-slider__icon" aria-hidden>{iconStart}</span>}
        <SliderTrack className="glass-slider__track">
          {({ state }) => {
            const pcts = state.values.map((_, i) => state.getThumbPercent(i) * 100);
            const from = pcts.length > 1 ? pcts[0] : 0;
            const to = pcts[pcts.length - 1];
            return (
              <>
                <div className="glass-slider__rail" />
                <div className="glass-slider__fill" style={{ '--from': from, '--to': to } as CSSProperties} />
                {ticks.map((p) => (
                  <span key={p} className="glass-slider__tick" style={{ '--p': p } as CSSProperties} />
                ))}
                {state.values.map((_, i) => (
                  <SliderThumb
                    key={i}
                    index={i}
                    className="glass-slider__thumb"
                    aria-label={state.values.length > 1 ? (i === 0 ? 'Minimum' : 'Maximum') : undefined}
                  />
                ))}
              </>
            );
          }}
        </SliderTrack>
        {iconEnd && <span className="glass-slider__icon" aria-hidden>{iconEnd}</span>}
      </div>
    </RACSlider>
  );
};

export const selection: Partial<ThemeComponents> = { Switch, Checkbox, CheckboxGroup, RadioGroup, Slider };
