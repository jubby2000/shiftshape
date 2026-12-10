'use client';
import { useState, type Ref } from 'react';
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
import type {
  NumberFieldProps,
  OtpFieldProps,
  SearchFieldProps,
  TagFieldProps,
  TextFieldProps,
  ThemeComponents,
} from '@shiftshape/core';
import { FieldFoot, FieldHead, cx } from '../lib/parts';
import { PickList } from '../lib/pickers-parts';
import { fieldProps, useFieldSize } from '../lib/text-input-parts';

// Geist: TextField (= Input), SearchField (= SearchInput), NumberField, OtpField, TagField.
// Styles in ../styles/text-input.css. Sources: vercel.com/geist/input (sizes, prefix/suffix, search,
// error, label, best practices); Geist has no number / OTP / tag page, so those reuse the Input chrome.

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
      className="geist-field geist-tf"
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
      <FieldHead label={label} description={description} />
      <Group className={cx('geist-box', isMultiline && 'geist-box--multi')}>
        {iconStart && <span className="geist-cell geist-cell--icon">{iconStart}</span>}
        {prefix && <span className="geist-cell geist-cell--text geist-cell--start">{prefix}</span>}
        {isMultiline ? (
          <TextArea ref={inputRef as Ref<HTMLTextAreaElement>} className="geist-input geist-input--multi" rows={rows} placeholder={placeholder} />
        ) : (
          <Input ref={inputRef as Ref<HTMLInputElement>} className="geist-input" placeholder={placeholder} />
        )}
        {suffix && <span className="geist-cell geist-cell--text geist-cell--end">{suffix}</span>}
      </Group>
      {showCount && maxLength ? (
        <span className="geist-charcount" data-full={count >= maxLength || undefined}>
          {count} / {maxLength}
        </span>
      ) : null}
      <FieldFoot errorMessage={errorMessage} />
    </RTextField>
  );
}

function SearchField({ label, description, value, defaultValue, onChange, onSubmit, placeholder, inputRef, ...rest }: SearchFieldProps) {
  const size = useFieldSize();
  return (
    <RSearchField
      className="geist-field geist-tf geist-search"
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
      <FieldHead label={label} description={description} />
      <Group className="geist-box">
        <span className="geist-cell geist-cell--icon" aria-hidden>
          <Icon name="search" size={16} />
        </span>
        <Input ref={inputRef} className="geist-input" placeholder={placeholder ?? 'Search'} />
        <Button className="geist-clear" aria-label="Clear search">
          <Icon name="close" size={14} />
        </Button>
      </Group>
    </RSearchField>
  );
}

const Minus = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
    <path d="M3.5 8h9" />
  </svg>
);
const Plus = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
    <path d="M3.5 8h9M8 3.5v9" />
  </svg>
);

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
      className="geist-field geist-tf geist-num"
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
      <FieldHead label={label} description={description} />
      <Group className="geist-box">
        <Button slot="decrement" className="geist-cell geist-cell--btn geist-cell--start">
          <Minus />
        </Button>
        <Input className="geist-input geist-input--num" />
        <Button slot="increment" className="geist-cell geist-cell--btn geist-cell--end">
          <Plus />
        </Button>
      </Group>
      <FieldFoot errorMessage={errorMessage} />
    </RNumberField>
  );
}

/*
 * OTP: RAC 1.23 has no OTP field. One real <input> (focus, caret, paste, IME and autofill stay
 * native) is stretched invisibly over N display cells.
 * shortcut: no per-cell caret or mid-string editing; edits always act on the end of the value.
 */
function OtpField({ label, description, errorMessage, length = 6, value, onChange, onComplete, inputMode = 'numeric', ...rest }: OtpFieldProps) {
  const size = useFieldSize();
  const [inner, setInner] = useState('');
  const [focused, setFocused] = useState(false);
  const v = value ?? inner;
  const active = Math.min(v.length, length - 1);
  return (
    <RTextField
      className="geist-field geist-tf geist-otp"
      data-size={size}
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
      <FieldHead label={label} description={description} />
      <div className="geist-otp__cells">
        {Array.from({ length }, (_, i) => (
          <span
            key={i}
            className="geist-otp__cell"
            data-filled={i < v.length || undefined}
            data-active={(focused && i === active) || undefined}
            aria-hidden
          >
            {v[i] ?? ''}
          </span>
        ))}
        <Input className="geist-otp__input" maxLength={length} inputMode={inputMode} autoComplete="one-time-code" />
      </div>
      <FieldFoot errorMessage={errorMessage} />
    </RTextField>
  );
}

function TagField({ label, description, errorMessage, suggestions = [], value, defaultValue, onChange, placeholder, ...rest }: TagFieldProps) {
  const size = useFieldSize();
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
    <ComboBox
      className="geist-field geist-tf geist-tags"
      data-size={size}
      allowsCustomValue
      selectedKey={null}
      inputValue={text}
      onInputChange={setText}
      onSelectionChange={(k) => {
        if (k !== null) add(byId.get(String(k)) ?? String(k));
      }}
      isDisabled={rest.isDisabled}
      isReadOnly={rest.isReadOnly}
      isRequired={rest.isRequired}
      isInvalid={rest.isInvalid}
      name={rest.name}
      aria-label={rest['aria-label'] ?? (label ? undefined : 'Tags')}
    >
      <FieldHead label={label} description={description} />
      <Group className="geist-box geist-box--tags">
        {tags.length > 0 && (
          <TagGroup className="geist-taggroup" aria-label="Selected" onRemove={(keys) => set(tags.filter((t) => !keys.has(t)))}>
            <TagList className="geist-taglist">
              {tags.map((t) => (
                <Tag key={t} id={t} textValue={t} className="geist-chip">
                  {({ allowsRemoving }) => (
                    <>
                      <span>{t}</span>
                      {allowsRemoving && (
                        <Button slot="remove" className="geist-chip__x" aria-label={`Remove ${t}`}>
                          <Icon name="close" size={12} />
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
          className="geist-input geist-input--tags"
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
      </Group>
      <FieldFoot errorMessage={errorMessage} />
      {suggestions.length > 0 && <PickList items={suggestions.filter((s) => !tags.includes(s.label))} empty="Press Enter to add your own." />}
    </ComboBox>
  );
}

export const textInput: Partial<ThemeComponents> = { TextField, SearchField, NumberField, OtpField, TagField };
