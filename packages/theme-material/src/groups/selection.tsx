'use client';
import type { CSSProperties, ReactNode } from 'react';
import {
  Checkbox as RACCheckbox,
  CheckboxGroup as RACCheckboxGroup,
  FieldError,
  Label,
  Radio,
  RadioGroup as RACRadioGroup,
  Slider as RACSlider,
  SliderOutput,
  SliderThumb,
  SliderTrack,
  Switch as RACSwitch,
  Text,
} from 'react-aria-components';
import type { ThemeComponents } from '@shiftshape/core';
import { Ripple } from '../lib/ripple';
import { CheckIcon, CloseIcon } from '../icons';

// Material 3 Expressive: Switch, Checkbox, CheckboxGroup, RadioGroup, Slider.
// Styles for this group live in ../styles/selection.css.

const Switch: ThemeComponents['Switch'] = ({ children, isSelected, defaultSelected, onChange, isDisabled, name }) => (
  <RACSwitch
    className="material-switch"
    isSelected={isSelected}
    defaultSelected={defaultSelected}
    onChange={onChange}
    isDisabled={isDisabled}
    name={name}
  >
    <span className="material-switch__track">
      {/* 40dp state-layer circle centered on the handle; the handle itself is 16 / 24 / 28dp. */}
      <span className="material-switch__thumb md-stateful-circle">
        <Ripple centered />
        <span className="material-switch__handle">
          <span className="material-switch__icon material-switch__icon--on"><CheckIcon size={16} /></span>
          <span className="material-switch__icon material-switch__icon--off"><CloseIcon size={16} /></span>
        </span>
      </span>
    </span>
    {children && <span className="material-switch__label">{children}</span>}
  </RACSwitch>
);

/** Animated check / dash. pathLength=1 lets the CSS draw it with stroke-dashoffset. */
function CheckMark() {
  return (
    <svg className="material-checkbox__mark" viewBox="0 0 18 18" aria-hidden focusable="false">
      <path className="material-checkbox__check" pathLength={1} d="M3.9 9.4 7.5 13 14.1 5.5" />
      <path className="material-checkbox__dash" pathLength={1} d="M4.5 9H13.5" />
    </svg>
  );
}

function CheckboxBody({ children, description }: { children?: ReactNode; description?: string }) {
  return (
    <>
      <span className="material-checkbox__target">
        <Ripple centered />
        <span className="material-checkbox__box">
          <CheckMark />
        </span>
      </span>
      {(children || description) && (
        <span className="material-checkbox__text">
          {children && <span className="material-checkbox__label">{children}</span>}
          {description && <span className="material-checkbox__description">{description}</span>}
        </span>
      )}
    </>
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
    className="material-checkbox"
    isSelected={isSelected}
    defaultSelected={defaultSelected}
    isIndeterminate={isIndeterminate}
    isInvalid={isInvalid}
    isDisabled={isDisabled}
    onChange={onChange}
    value={value}
  >
    <CheckboxBody>{children}</CheckboxBody>
  </RACCheckbox>
);

function FieldFooter({ description, errorMessage, isInvalid }: { description?: string; errorMessage?: string; isInvalid?: boolean }) {
  return (
    <>
      {description && !isInvalid && <Text slot="description" className="material-field__help">{description}</Text>}
      <FieldError className="material-field__help material-field__help--error">{errorMessage}</FieldError>
    </>
  );
}

const CheckboxGroup: ThemeComponents['CheckboxGroup'] = ({
  options,
  value,
  defaultValue,
  onChange,
  orientation = 'vertical',
  label,
  description,
  errorMessage,
  isInvalid,
  isDisabled,
  isRequired,
  isReadOnly,
  name,
  'aria-label': ariaLabel,
}) => (
  <RACCheckboxGroup
    className="material-field"
    value={value}
    defaultValue={defaultValue}
    onChange={onChange}
    isInvalid={isInvalid}
    isDisabled={isDisabled}
    isRequired={isRequired}
    isReadOnly={isReadOnly}
    name={name}
    aria-label={ariaLabel}
  >
    {label && <Label className="material-field__label">{label}</Label>}
    <div className="material-field__options" data-orientation={orientation}>
      {options.map((o) => (
        <RACCheckbox key={o.value} value={o.value} isDisabled={o.isDisabled} className="material-checkbox">
          <CheckboxBody description={o.description}>{o.label}</CheckboxBody>
        </RACCheckbox>
      ))}
    </div>
    <FieldFooter description={description} errorMessage={errorMessage} isInvalid={isInvalid} />
  </RACCheckboxGroup>
);

const RadioGroup: ThemeComponents['RadioGroup'] = ({
  options,
  value,
  defaultValue,
  onChange,
  orientation = 'vertical',
  label,
  description,
  errorMessage,
  isInvalid,
  isDisabled,
  isRequired,
  isReadOnly,
  name,
  'aria-label': ariaLabel,
}) => (
  <RACRadioGroup
    className="material-field"
    value={value}
    defaultValue={defaultValue}
    onChange={onChange}
    orientation={orientation}
    isInvalid={isInvalid}
    isDisabled={isDisabled}
    isRequired={isRequired}
    isReadOnly={isReadOnly}
    name={name}
    aria-label={ariaLabel}
  >
    {label && <Label className="material-field__label">{label}</Label>}
    <div className="material-field__options" data-orientation={orientation}>
      {options.map((o) => (
        <Radio key={o.value} value={o.value} isDisabled={o.isDisabled} className="material-radio">
          <span className="material-radio__target">
            <Ripple centered />
            <span className="material-radio__ring">
              <span className="material-radio__dot" />
            </span>
          </span>
          <span className="material-checkbox__text">
            <span className="material-checkbox__label">{o.label}</span>
            {o.description && <span className="material-checkbox__description">{o.description}</span>}
          </span>
        </Radio>
      ))}
    </div>
    <FieldFooter description={description} errorMessage={errorMessage} isInvalid={isInvalid} />
  </RACRadioGroup>
);

/** Ticks per slider are capped so a step of 1 over 0..10000 does not render 10k nodes. */
const MAX_TICKS = 101;

const Slider: ThemeComponents['Slider'] = ({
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
}) => {
  const initial = value ?? defaultValue ?? minValue;
  const thumbs = Array.isArray(initial) ? initial.length : 1;
  const tickCount = Math.floor((maxValue - minValue) / step) + 1;
  const ticks = showTicks && tickCount > 1 && tickCount <= MAX_TICKS ? Array.from({ length: tickCount }, (_, i) => i / (tickCount - 1)) : [];
  return (
    <RACSlider
      className="material-slider"
      value={value as number | number[] | undefined}
      defaultValue={defaultValue as number | number[] | undefined}
      onChange={onChange as ((v: number | number[]) => void) | undefined}
      minValue={minValue}
      maxValue={maxValue}
      step={step}
      formatOptions={formatOptions}
      isDisabled={isDisabled}
      orientation={orientation}
      aria-label={ariaLabel ?? (label ? undefined : 'Slider')}
    >
      {(label || showValue) && (
        <div className="material-slider__header">
          {label && <Label className="material-slider__label">{label}</Label>}
          {showValue && <SliderOutput className="material-slider__output" />}
        </div>
      )}
      <div className="material-slider__row">
        {iconStart && <span className="material-slider__icon" aria-hidden>{iconStart}</span>}
        <SliderTrack className="material-slider__track">
          {({ state }) => {
            const pcts = Array.from({ length: thumbs }, (_, i) => state.getThumbPercent(i) * 100);
            // Segments between handles; a 6dp gap (plus half the 4dp handle) separates each segment from a handle.
            const edges = [0, ...pcts, 100];
            const segs = edges.slice(0, -1).map((from, i) => {
              const to = edges[i + 1];
              const active = thumbs === 1 ? i === 0 : i === 1;
              return { from, to, active, handleBefore: i > 0, handleAfter: i < thumbs };
            });
            const lo = thumbs === 1 ? 0 : pcts[0];
            const hi = thumbs === 1 ? pcts[0] : pcts[thumbs - 1];
            return (
              <>
                <div className="material-slider__bar">
                  {segs.map((s, i) => (
                    <div
                      key={i}
                      className="material-slider__segment"
                      data-active={s.active || undefined}
                      data-handle-before={s.handleBefore || undefined}
                      data-handle-after={s.handleAfter || undefined}
                      style={{ '--from': s.from, '--to': s.to } as CSSProperties}
                    />
                  ))}
                  {ticks.map((t, i) => {
                    const p = t * 100;
                    return <span key={i} className="material-slider__tick" data-active={(p >= lo && p <= hi) || undefined} style={{ '--p': p } as CSSProperties} />;
                  })}
                  {!showTicks && hi < 99.9 && <span className="material-slider__stop" data-end="end" />}
                  {!showTicks && thumbs > 1 && lo > 0.1 && <span className="material-slider__stop" data-end="start" />}
                </div>
                <div className="material-slider__thumbs">
                {Array.from({ length: thumbs }, (_, i) => (
                  <SliderThumb key={i} index={i} className="material-slider__thumb" aria-label={thumbs > 1 ? (i === 0 ? 'Start' : 'End') : undefined}>
                    {({ state: s }) => (
                      <span className="material-slider__bubble" aria-hidden>
                        {s.getThumbValueLabel(i)}
                      </span>
                    )}
                  </SliderThumb>
                ))}
                </div>
              </>
            );
          }}
        </SliderTrack>
        {iconEnd && <span className="material-slider__icon" aria-hidden>{iconEnd}</span>}
      </div>
    </RACSlider>
  );
};

export const selection = { Switch, Checkbox, CheckboxGroup, RadioGroup, Slider };
