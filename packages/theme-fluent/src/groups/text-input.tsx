'use client';
import { useState, type CSSProperties, type Ref } from 'react';
import {
  Button,
  ComboBox,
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
import type { NumberFieldProps, OtpFieldProps, SearchFieldProps, TagFieldProps, TextFieldProps, ThemeComponents } from '@shiftshape/core';
import { Desc, Err, Lab, cx } from '../lib/text-input-parts';
import { PickList } from '../lib/pickers-parts';

// Fluent 2: TextField, SearchField, NumberField, OtpField, TagField. Styles in ../styles/text-input.css.
//   TextField   -> v9 Input / Textarea (outline appearance, medium, 32px) inside a Field.
//   SearchField -> v9 SearchBox (Input + Search icon + Dismiss).
//   NumberField -> v9 SpinButton (stacked 24px chevron buttons on the right).
//   OtpField    -> no v9 component: N medium-large Input boxes (40px) with the Input focus underline.
//   TagField    -> v9 TagPicker (control with Tags, expand icon, Listbox popup).
// The focus underline, hover/pressed strokes and invalid border are in .fluent-ctl (see CSS).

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
  const [len, setLen] = useState((value ?? defaultValue ?? '').length);
  const count = value !== undefined ? value.length : len;
  const counter = showCount && maxLength;
  return (
    <RTextField
      className="fluent-field fluent-tf"
      value={value}
      defaultValue={defaultValue}
      onChange={(v) => {
        setLen(v.length);
        onChange?.(v);
      }}
      type={type}
      maxLength={maxLength}
      autoFocus={autoFocus}
      isDisabled={rest.isDisabled}
      isReadOnly={rest.isReadOnly}
      isRequired={rest.isRequired}
      isInvalid={rest.isInvalid}
      name={rest.name}
      aria-label={rest['aria-label']}
    >
      <Lab text={label} required={rest.isRequired} />
      <div className="fluent-ctl" data-multiline={isMultiline || undefined} data-before={iconStart || prefix ? '' : undefined} data-after={suffix ? '' : undefined}>
        {iconStart && <span className="fluent-ctl__content fluent-icon">{iconStart}</span>}
        {prefix && <span className="fluent-ctl__content fluent-ctl__affix">{prefix}</span>}
        {isMultiline ? (
          <TextArea ref={inputRef as Ref<HTMLTextAreaElement>} className="fluent-ctl__input" rows={rows} placeholder={placeholder} style={{ '--fl-rows': rows } as CSSProperties} />
        ) : (
          <Input ref={inputRef as Ref<HTMLInputElement>} className="fluent-ctl__input" placeholder={placeholder} />
        )}
        {suffix && <span className="fluent-ctl__content fluent-ctl__affix">{suffix}</span>}
      </div>
      <Err text={errorMessage} />
      {(description || counter) && (
        <div className="fluent-tf__foot">
          <Desc text={description} />
          {counter ? (
            <span className="fluent-field__hint fluent-tf__count" data-full={count >= maxLength || undefined}>
              {count} / {maxLength}
            </span>
          ) : null}
        </div>
      )}
    </RTextField>
  );
}

function SearchField({ label, description, value, defaultValue, onChange, onSubmit, placeholder, inputRef, ...rest }: SearchFieldProps) {
  return (
    <RSearchField
      className="fluent-field fluent-tf fluent-search"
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
      <Lab text={label} required={rest.isRequired} />
      <div className="fluent-ctl" data-before="" data-after="">
        <span className="fluent-ctl__content fluent-icon">
          <Icon name="search" size={20} />
        </span>
        <Input ref={inputRef} className="fluent-ctl__input" placeholder={placeholder ?? 'Search'} />
        <Button className="fluent-ctl__content fluent-ctl__dismiss fluent-icon" aria-label="Clear search">
          <Icon name="close" size={20} />
        </Button>
      </div>
      <Desc text={description} />
    </RSearchField>
  );
}

/** ChevronUp16Regular / ChevronDown16Regular-like glyph (1px stroke on a 16px grid), as v9 SpinButton uses. */
const SpinChevron = ({ up }: { up?: boolean }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={up ? 'M4 10l4-4 4 4' : 'M4 6l4 4 4-4'} />
  </svg>
);

function NumberField({
  label,
  description,
  errorMessage,
  value,
  defaultValue,
  onChange,
  minValue,
  maxValue,
  step,
  formatOptions,
  ...rest
}: NumberFieldProps) {
  // Intl throws on an unsupported unit; drop the options rather than crash the page.
  let fmt = formatOptions;
  try {
    if (fmt) new Intl.NumberFormat(undefined, fmt);
  } catch {
    fmt = undefined;
  }
  return (
    <RNumberField
      className="fluent-field fluent-tf"
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      minValue={minValue}
      maxValue={maxValue}
      step={step}
      formatOptions={fmt}
      isDisabled={rest.isDisabled}
      isReadOnly={rest.isReadOnly}
      isRequired={rest.isRequired}
      isInvalid={rest.isInvalid}
      name={rest.name}
      aria-label={rest['aria-label']}
    >
      <Lab text={label} required={rest.isRequired} />
      <Group className="fluent-ctl fluent-spin">
        <Input className="fluent-ctl__input" />
        <Button slot="increment" className="fluent-spin__btn fluent-icon">
          <SpinChevron up />
        </Button>
        <Button slot="decrement" className="fluent-spin__btn fluent-icon">
          <SpinChevron />
        </Button>
      </Group>
      <Err text={errorMessage} />
      <Desc text={description} />
    </RNumberField>
  );
}

/*
 * OTP: RAC has no OTP field. One real <input> (focus, caret, paste, IME and autofill stay native) is
 * stretched invisibly over N display cells; the active cell carries the Input focus underline.
 * shortcut: no per-cell caret or mid-string editing; edits always act on the end of the value.
 */
function OtpField({ label, description, errorMessage, length = 6, value, onChange, onComplete, inputMode = 'numeric', ...rest }: OtpFieldProps) {
  const [inner, setInner] = useState('');
  const [focused, setFocused] = useState(false);
  const v = value ?? inner;
  const active = Math.min(v.length, length - 1);
  return (
    <RTextField
      className="fluent-field fluent-tf fluent-otp"
      value={v}
      onChange={(next) => {
        const clean = (inputMode === 'numeric' ? next.replace(/\D/g, '') : next).slice(0, length);
        setInner(clean);
        onChange?.(clean);
        if (clean.length === length) onComplete?.(clean);
      }}
      onFocusChange={setFocused}
      isDisabled={rest.isDisabled}
      isReadOnly={rest.isReadOnly}
      isRequired={rest.isRequired}
      isInvalid={rest.isInvalid}
      name={rest.name}
      aria-label={rest['aria-label'] ?? (label ? undefined : 'One-time code')}
    >
      <Lab text={label} required={rest.isRequired} />
      <div className="fluent-otp__cells">
        {Array.from({ length }, (_, i) => (
          <span key={i} className="fluent-otp__cell" data-filled={i < v.length || undefined} data-active={(focused && i === active) || undefined} aria-hidden>
            {v[i] ?? ''}
          </span>
        ))}
        <Input className="fluent-otp__input" maxLength={length} inputMode={inputMode} autoComplete="one-time-code" />
      </div>
      <Err text={errorMessage} />
      <Desc text={description} />
    </RTextField>
  );
}

function TagField({ label, description, errorMessage, suggestions = [], value, defaultValue, onChange, placeholder, ...rest }: TagFieldProps) {
  const [inner, setInner] = useState<string[]>(defaultValue ?? []);
  const [text, setText] = useState('');
  const tags = value ?? inner;
  const editable = !rest.isReadOnly && !rest.isDisabled;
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
    <ComboBox
      className="fluent-field fluent-tf fluent-tpk"
      allowsCustomValue
      selectedKey={null}
      inputValue={text}
      onInputChange={setText}
      onSelectionChange={(k) => {
        if (k !== null) add(byId.get(String(k)) ?? String(k));
      }}
      menuTrigger="focus"
      isDisabled={rest.isDisabled}
      isReadOnly={rest.isReadOnly}
      isRequired={rest.isRequired}
      isInvalid={rest.isInvalid}
      name={rest.name}
      aria-label={rest['aria-label'] ?? (label ? undefined : 'Tags')}
    >
      <Lab text={label} required={rest.isRequired} />
      <Group className="fluent-ctl fluent-ctl--tags">
        {tags.length > 0 && (
          <TagGroup className="fluent-tpk__group" aria-label="Selected" onRemove={editable ? (keys) => set(tags.filter((t) => !keys.has(t))) : undefined}>
            <TagList className="fluent-tpk__list">
              {tags.map((t) => (
                <Tag key={t} id={t} textValue={t} className="fluent-tpk-tag">
                  {({ allowsRemoving }) => (
                    <>
                      <span className="fluent-tpk-tag__text">{t}</span>
                      {allowsRemoving && (
                        <Button slot="remove" className="fluent-tpk-tag__dismiss fluent-icon" aria-label={`Remove ${t}`}>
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
          className="fluent-tpk__input"
          placeholder={tags.length ? '' : placeholder}
          onKeyDown={(e) => {
            if (!editable) return;
            const el = e.currentTarget;
            const optionFocused = !!el.getAttribute('aria-activedescendant');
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
        <Button className={cx('fluent-ctl__expand', 'fluent-icon')} aria-label="Show options">
          <Icon name="chevronDown" size={16} />
        </Button>
      </Group>
      <Err text={errorMessage} />
      <Desc text={description} />
      {suggestions.length > 0 && <PickList items={suggestions.filter((s) => !tags.includes(s.label))} empty="Press Enter to add your own" />}
    </ComboBox>
  );
}

export const textInput: Partial<ThemeComponents> = { TextField, SearchField, NumberField, OtpField, TagField };
