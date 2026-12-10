'use client';
import { useState, type CSSProperties, type Ref } from 'react';
import {
  Button,
  ComboBox as RComboBox,
  Group,
  Input,
  NumberField as RNumberField,
  SearchField as RSearchField,
  Tag,
  TagGroup,
  TagList,
  TextArea,
  TextField as RTextField,
} from 'react-aria-components';
import { Icon } from '@shiftshape/core';
import type {
  NumberFieldProps,
  OtpFieldProps,
  SearchFieldProps,
  TagFieldProps,
  TextFieldProps,
  ThemeComponents,
} from '@shiftshape/core';
import { cx } from '../lib/parts';
import { Foot, Head, Invalid, fieldProps, useFieldSize, useLayerAttr } from '../lib/text-input-parts';
import { PickList } from '../lib/pickers-parts';

// Carbon: TextField (TextInput / TextArea), SearchField, NumberField (NumberInput), OtpField,
// TagField (FilterableMultiSelect with tags). Styles in ../styles/text-input.css.
// The contract has no warn state, so Carbon's warning variants are not modelled.

/** TextInput / TextArea: field-01 fill, 1px bottom border, 2px focus outline, label-01 label. */
function TextField({
  label,
  description,
  errorMessage,
  value,
  defaultValue,
  onChange,
  placeholder,
  type = 'text',
  isMultiline,
  rows = 3,
  iconStart,
  prefix,
  suffix,
  maxLength,
  showCount,
  autoFocus,
  inputRef,
  ...rest
}: TextFieldProps) {
  const size = useFieldSize();
  const [len, setLen] = useState((value ?? defaultValue ?? '').length);
  const count = value !== undefined ? value.length : len;
  return (
    <RTextField
      className="carbon-tf"
      data-size={size}
      value={value}
      defaultValue={defaultValue}
      onChange={(v) => {
        setLen(v.length);
        onChange?.(v);
      }}
      type={type}
      maxLength={maxLength}
      autoFocus={autoFocus}
      {...fieldProps(rest)}
    >
      <Head label={label} counter={showCount && maxLength ? `${count}/${maxLength}` : undefined} />
      <div className={cx('carbon-box', isMultiline && 'carbon-box--multi')}>
        {iconStart && <span className="carbon-box__icon">{iconStart}</span>}
        {prefix && <span className="carbon-box__affix">{prefix}</span>}
        {isMultiline ? (
          <TextArea ref={inputRef as Ref<HTMLTextAreaElement>} className="carbon-input carbon-input--multi" rows={rows} placeholder={placeholder} style={{ '--c-rows': rows } as CSSProperties} />
        ) : (
          <Input ref={inputRef as Ref<HTMLInputElement>} className="carbon-input" placeholder={placeholder} />
        )}
        {suffix && <span className="carbon-box__affix">{suffix}</span>}
        <Invalid />
      </div>
      <Foot description={description} errorMessage={errorMessage} />
    </RTextField>
  );
}

/**
 * Carbon Search (sm 32 / md 40): magnifier at the start, clear button the height of the field at the
 * end, shown only when there is text. In compact regions (Toolbar, Table) it is the expandable search:
 * a square magnifier that opens to the full width on focus and closes again when empty and blurred.
 */
function SearchField({ label, description, value, defaultValue, onChange, onSubmit, placeholder, inputRef, ...rest }: SearchFieldProps) {
  const size = useFieldSize();
  return (
    <RSearchField
      className={cx('carbon-tf', 'carbon-search', size === 'sm' && 'carbon-search--expandable')}
      data-size={size}
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      onSubmit={onSubmit}
      isDisabled={rest.isDisabled}
      isReadOnly={rest.isReadOnly}
      isRequired={rest.isRequired}
      name={rest.name}
      aria-label={rest['aria-label'] ?? (label ? undefined : 'Search')}
    >
      <Head label={label} />
      <div className="carbon-box carbon-search__box">
        <span className="carbon-search__icon" aria-hidden>
          <Icon name="search" size={16} />
        </span>
        <Input ref={inputRef} className="carbon-input carbon-search__input" placeholder={placeholder ?? 'Search'} />
        <Button className="carbon-search__clear" aria-label="Clear search">
          <Icon name="close" size={16} />
        </Button>
      </div>
      <Foot description={description} withError={false} />
    </RSearchField>
  );
}

/** Carbon's Subtract glyph on the same 32px grid as the theme icons (the icon set has no minus). */
const Minus = () => (
  <svg width={16} height={16} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden focusable="false">
    <path d="M5 16h22" />
  </svg>
);

/** NumberInput: field fill, two square steppers (down, up) flush right, Carbon 16px glyphs. */
function NumberField({ label, description, errorMessage, value, defaultValue, onChange, minValue, maxValue, step, formatOptions, ...rest }: NumberFieldProps) {
  const size = useFieldSize();
  // Intl throws on an unsupported unit; drop the options rather than crash the page.
  let fmt = formatOptions;
  try {
    if (fmt) new Intl.NumberFormat(undefined, fmt);
  } catch {
    fmt = undefined;
  }
  return (
    <RNumberField
      className="carbon-tf carbon-num"
      data-size={size}
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      minValue={minValue}
      maxValue={maxValue}
      step={step}
      formatOptions={fmt}
      {...fieldProps(rest)}
    >
      <Head label={label} />
      <Group className="carbon-box">
        <Input className="carbon-input" />
        <Invalid />
        <div className="carbon-num__controls">
          <Button slot="decrement" className="carbon-num__btn" aria-label="Decrement">
            <Minus />
          </Button>
          <Button slot="increment" className="carbon-num__btn" aria-label="Increment">
            <Icon name="add" size={16} />
          </Button>
        </div>
      </Group>
      <Foot description={description} errorMessage={errorMessage} />
    </RNumberField>
  );
}

/*
 * One-time code. Carbon has no OTP component, so this is built from its parts: one field-fill cell per
 * character (text-input metrics: 1px bottom border, 2px focus outline on the active cell), 8px apart.
 * RAC 1.23 has no OTP field, so one real <input> (focus, caret, paste, IME and autofill stay native)
 * is stretched invisibly over the cells.
 * shortcut: no per-cell caret or mid-string editing, edits act on the end of the value; upgrade when RAC ships OTPField.
 */
function OtpField({ label, description, errorMessage, length = 6, value, onChange, onComplete, inputMode = 'numeric', ...rest }: OtpFieldProps) {
  const size = useFieldSize();
  const [inner, setInner] = useState('');
  const [focused, setFocused] = useState(false);
  const v = value ?? inner;
  const active = Math.min(v.length, length - 1);
  return (
    <RTextField
      className="carbon-tf carbon-otp"
      data-size={size}
      value={v}
      onChange={(next) => {
        const clean = (inputMode === 'numeric' ? next.replace(/\D/g, '') : next).slice(0, length);
        setInner(clean);
        onChange?.(clean);
        if (clean.length === length) onComplete?.(clean);
      }}
      onFocusChange={setFocused}
      {...fieldProps({ ...rest, 'aria-label': rest['aria-label'] ?? (label ? undefined : 'One-time code') })}
    >
      <Head label={label} />
      <div className="carbon-otp__cells">
        {Array.from({ length }, (_, i) => (
          <span key={i} className="carbon-otp__cell" data-filled={i < v.length || undefined} data-active={(focused && i === active) || undefined} aria-hidden>
            {v[i] ?? ''}
          </span>
        ))}
        <Input className="carbon-otp__input" maxLength={length} inputMode={inputMode} autoComplete="one-time-code" />
      </div>
      <Foot description={description} errorMessage={errorMessage} />
    </RTextField>
  );
}

/**
 * FilterableMultiSelect with tags: gray Carbon tags (24px, pill, dismissible) wrap inside the field next
 * to a borderless input, with the chevron at the end and a checkbox list of suggestions below.
 * Enter or comma adds the typed text, Backspace on an empty input removes the last tag.
 */
function TagField({ label, description, errorMessage, suggestions = [], value, defaultValue, onChange, placeholder, ...rest }: TagFieldProps) {
  const size = useFieldSize();
  const layer = useLayerAttr();
  const [inner, setInner] = useState<string[]>(defaultValue ?? []);
  const [text, setText] = useState('');
  const tags = value ?? inner;
  const set = (next: string[]) => {
    setInner(next);
    onChange?.(next);
  };
  const add = (raw: string) => {
    const t = raw.trim();
    if (t && !tags.includes(t)) set([...tags, t]);
    setText('');
  };
  const byId = new Map(suggestions.map((s) => [String(s.id), s.label]));
  return (
    <RComboBox
      className="carbon-tf carbon-tags"
      data-size={size}
      allowsCustomValue
      selectedKey={null}
      inputValue={text}
      onInputChange={setText}
      onSelectionChange={(k) => {
        if (k === null) return;
        const l = byId.get(String(k)) ?? String(k);
        set(tags.includes(l) ? tags.filter((t) => t !== l) : [...tags, l]);
        setText('');
      }}
      {...fieldProps({ ...rest, 'aria-label': rest['aria-label'] ?? (label ? undefined : 'Tags') })}
    >
      <Head label={label} />
      <Group className="carbon-box carbon-box--tags">
        <div className="carbon-tags__inner">
          {/* Tag ids are prefixed: RAC builds the tags and the suggestion list in one collection, so ids must not collide. */}
          {tags.length > 0 && (
            <TagGroup className="carbon-taggroup" aria-label="Selected" onRemove={(keys) => set(tags.filter((t) => !keys.has(`tag:${t}`)))}>
              <TagList className="carbon-taglist">
                {tags.map((t) => (
                  <Tag key={t} id={`tag:${t}`} textValue={t} className="carbon-tag">
                    {({ allowsRemoving }) => (
                      <>
                        <span className="carbon-tag__label">{t}</span>
                        {allowsRemoving && (
                          <Button slot="remove" className="carbon-tag__close" aria-label={`Remove ${t}`}>
                            <Icon name="close" size={16} />
                          </Button>
                        )}
                      </>
                    )}
                  </Tag>
                ))}
              </TagList>
            </TagGroup>
          )}
          <Input
            className="carbon-input carbon-tags__input"
            placeholder={tags.length ? '' : placeholder}
            onKeyDown={(e) => {
              const optionFocused = !!e.currentTarget.getAttribute('aria-activedescendant');
              if ((e.key === 'Enter' && !optionFocused) || e.key === ',') {
                if (text.trim()) {
                  e.preventDefault();
                  e.stopPropagation();
                  add(text);
                }
              } else if (e.key === 'Backspace' && !text && tags.length) {
                set(tags.slice(0, -1));
              }
            }}
          />
        </div>
        <Invalid />
        <Button className="carbon-chev-btn" aria-label="Show options">
          <Icon name="chevronDown" size={16} />
        </Button>
      </Group>
      <Foot description={description} errorMessage={errorMessage} />
      <PickList items={suggestions} checked={tags} empty="Enter adds your own" layer={layer} />
    </RComboBox>
  );
}

export const textInput: Partial<ThemeComponents> = { TextField, SearchField, NumberField, OtpField, TagField };
