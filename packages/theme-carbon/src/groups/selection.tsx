'use client';
import { useContext, useState, type ReactNode } from 'react';
import {
  Checkbox as RCheckbox,
  CheckboxGroup as RCheckboxGroup,
  Label,
  Radio,
  RadioGroup as RRadioGroup,
  Slider as RSlider,
  SliderStateContext,
  SliderThumb,
  Text,
  SliderTrack,
  Switch as RSwitch,
} from 'react-aria-components';
import { useLocale } from 'react-aria';
import { useLayout } from '@shiftshape/core';
import type {
  CheckboxGroupProps,
  CheckboxProps,
  RadioGroupProps,
  SliderProps,
  SwitchProps,
  ThemeComponents,
} from '@shiftshape/core';
import { FieldFoot, FieldHead, cx } from '../lib/parts';

// Carbon: Switch (Toggle), Checkbox, CheckboxGroup, RadioGroup, Slider. Styles in ../styles/selection.css.

/**
 * Carbon Toggle. The contract has no size, so the small toggle (32x16) is used in compact regions
 * (Toolbar, Table), the default (48x24) elsewhere, the same density rule core applies to buttons.
 * The label is the toggle's own text, set to the side (Carbon's labelA/labelB slot).
 */
function Switch({ children, isSelected, defaultSelected, onChange, isDisabled, name }: SwitchProps) {
  const small = useLayout().density === 'compact';
  return (
    <RSwitch
      className={cx('carbon-toggle', small && 'carbon-toggle--sm')}
      isSelected={isSelected}
      defaultSelected={defaultSelected}
      onChange={onChange}
      isDisabled={isDisabled}
      name={name}
    >
      <span className="carbon-toggle__switch" aria-hidden>
        {small && (
          <svg className="carbon-toggle__check" viewBox="0 0 6 5">
            <path d="M2.2 4.5L0 2.3l.9-.9 1.3 1.3L5.1 0l.9.9z" />
          </svg>
        )}
      </span>
      {children && <span className="carbon-toggle__text">{children}</span>}
    </RSwitch>
  );
}

function CheckBox() {
  return (
    <span className="carbon-check__box" aria-hidden>
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor">
        <path className="carbon-check__tick" d="M3.7 8.2l2.8 2.8 5.8-5.8" strokeWidth={1.5} />
        <path className="carbon-check__dash" d="M4 8h8" strokeWidth={2} />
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
    <RCheckbox className="carbon-check" {...rest}>
      <CheckBox />
      {(children || description) && (
        <span className="carbon-check__text">
          {children && <span className="carbon-check__label">{children}</span>}
          {description && <span className="carbon-helper">{description}</span>}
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
    <RCheckboxGroup className="carbon-field" {...rest}>
      <FieldHead label={label} description={undefined} />
      <div className="carbon-options" data-orientation={orientation}>
        {options.map((o) => (
          <CheckItem key={o.value} value={o.value} isDisabled={o.isDisabled} description={o.description}>
            {o.label}
          </CheckItem>
        ))}
      </div>
      {description && (
        <Text slot="description" className="carbon-helper">
          {description}
        </Text>
      )}
      <FieldFoot errorMessage={errorMessage} />
    </RCheckboxGroup>
  );
}

function RadioGroup({ label, description, errorMessage, options, orientation = 'vertical', ...rest }: RadioGroupProps) {
  return (
    <RRadioGroup className="carbon-field" orientation={orientation} {...rest}>
      <FieldHead label={label} description={undefined} />
      <div className="carbon-options" data-orientation={orientation}>
        {options.map((o) => (
          <Radio key={o.value} value={o.value} isDisabled={o.isDisabled} className="carbon-radio">
            <span className="carbon-radio__dot" aria-hidden />
            <span className="carbon-check__text">
              <span className="carbon-check__label">{o.label}</span>
              {o.description && <span className="carbon-helper">{o.description}</span>}
            </span>
          </Radio>
        ))}
      </div>
      {description && (
        <Text slot="description" className="carbon-helper">
          {description}
        </Text>
      )}
      <FieldFoot errorMessage={errorMessage} />
    </RRadioGroup>
  );
}

/** One tick per step, 1x4px above the rail. shortcut: more than 101 ticks are skipped (the slider still works). */
function Ticks({ min, max, step, vertical }: { min: number; max: number; step: number; vertical: boolean }) {
  const count = Math.floor((max - min) / step) + 1;
  if (!(count > 1) || count > 101) return null;
  const ticks: ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const pct = ((i * step) / (max - min)) * 100;
    ticks.push(<i key={i} className="carbon-slider__tick" style={vertical ? { bottom: `${pct}%` } : { insetInlineStart: `${pct}%` }} />);
  }
  return (
    <div className="carbon-slider__ticks" aria-hidden>
      {ticks}
    </div>
  );
}

/**
 * Carbon's number input beside the slider: 64x40, field background, bottom border, editable.
 * Commits on blur / Enter, reverts on Escape or garbage.
 * shortcut: non-numeric characters are stripped before parsing, so percent / unit formats show
 * correctly but are typed as plain numbers; upgrade to a NumberField if locale input is needed.
 */
function SliderInput({ index, name }: { index: number; name: string }) {
  const state = useContext(SliderStateContext);
  const [draft, setDraft] = useState<string | null>(null);
  if (!state) return null;
  const shown = draft ?? state.getThumbValueLabel(index);
  const commit = () => {
    if (draft !== null) {
      const n = Number(draft.replace(/[^0-9.\-]/g, ''));
      if (draft.trim() !== '' && Number.isFinite(n)) state.setThumbValue(index, n);
    }
    setDraft(null);
  };
  return (
    <input
      className="carbon-slider__number"
      type="text"
      inputMode="decimal"
      aria-label={name}
      disabled={state.isDisabled}
      value={shown}
      style={{ inlineSize: `calc(${shown.length}ch + 1.5rem)` }}
      onChange={(e) => setDraft(e.target.value)}
      onFocus={(e) => e.currentTarget.select()}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') commit();
        if (e.key === 'Escape') setDraft(null);
      }}
    />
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
  const { locale } = useLocale();
  const fmt = new Intl.NumberFormat(locale, formatOptions);
  const range = Array.isArray(value ?? defaultValue);
  const name = label ?? ariaLabel ?? 'Value';
  return (
    <RSlider
      className="carbon-slider"
      value={value as number | number[] | undefined}
      defaultValue={defaultValue as number | number[] | undefined}
      onChange={onChange}
      minValue={minValue}
      maxValue={maxValue}
      step={step}
      formatOptions={formatOptions}
      isDisabled={isDisabled}
      orientation={orientation}
      aria-label={label ? undefined : (ariaLabel ?? 'Value')}
    >
      {label && <Label className="carbon-label">{label}</Label>}
      <div className="carbon-slider__body">
        {showValue && range && <SliderInput index={0} name={`${name} start`} />}
        {iconStart ? <span className="carbon-slider__icon">{iconStart}</span> : <span className="carbon-slider__range">{fmt.format(minValue)}</span>}
        <SliderTrack className="carbon-slider__track">
          {({ state }) => {
            const n = state.values.length;
            const start = n > 1 ? state.getThumbPercent(0) * 100 : 0;
            const end = state.getThumbPercent(n - 1) * 100;
            return (
              <>
                <div className="carbon-slider__rail" />
                <div
                  className="carbon-slider__fill"
                  style={
                    vertical
                      ? { bottom: `${start}%`, height: `${end - start}%` }
                      : { insetInlineStart: `${start}%`, width: `${end - start}%` }
                  }
                />
                {showTicks && <Ticks min={minValue} max={maxValue} step={step} vertical={vertical} />}
                {state.values.map((_, i) => (
                  <SliderThumb key={i} index={i} className="carbon-slider__thumb">
                    <span className="carbon-slider__knob" />
                  </SliderThumb>
                ))}
              </>
            );
          }}
        </SliderTrack>
        {iconEnd ? <span className="carbon-slider__icon">{iconEnd}</span> : <span className="carbon-slider__range">{fmt.format(maxValue)}</span>}
        {showValue && <SliderInput index={range ? 1 : 0} name={range ? `${name} end` : name} />}
      </div>
    </RSlider>
  );
}

export const selection: Partial<ThemeComponents> = { Switch, Checkbox, CheckboxGroup, RadioGroup, Slider };
