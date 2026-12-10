'use client';
import { useState, type Ref } from 'react';
import {
  Button,
  ComboBox,
  Group,
  Input,
  Label,
  NumberField as RNumberField,
  SearchField as RSearchField,
  Tag,
  TagGroup,
  TagList,
  Text,
  TextArea,
  TextField as RTextField,
  FieldError,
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
import { PickList } from '../lib/pickers-parts';

// Brutal: TextField, SearchField, NumberField, OtpField, TagField.
// Styles for this group live in ../styles/text-input.css.

const Desc = ({ text }: { text?: string }) =>
  text ? (
    <Text slot="description" className="brutal-description">
      {text}
    </Text>
  ) : null;

const Err = ({ text }: { text?: string }) => <FieldError className="brutal-error">{text}</FieldError>;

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
  return (
    <RTextField
      className={cx('brutal-field', 'brutal-tf')}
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
      {label && <Label className="brutal-label brutal-tab">{label}</Label>}
      <div className={cx('brutal-box', isMultiline && 'brutal-box--multi')}>
        {iconStart && <span className="brutal-cell brutal-cell--icon">{iconStart}</span>}
        {prefix && <span className="brutal-cell brutal-cell--text">{prefix}</span>}
        {isMultiline ? (
          <TextArea ref={inputRef as Ref<HTMLTextAreaElement>} className="brutal-input brutal-input--multi" rows={rows} placeholder={placeholder} />
        ) : (
          <Input ref={inputRef as Ref<HTMLInputElement>} className="brutal-input" placeholder={placeholder} />
        )}
        {suffix && <span className="brutal-cell brutal-cell--text">{suffix}</span>}
      </div>
      {(showCount && maxLength) || description ? (
        <div className="brutal-foot">
          <Desc text={description} />
          {showCount && maxLength ? (
            <span className="brutal-tf-count" data-full={count >= maxLength || undefined}>
              {count} / {maxLength}
            </span>
          ) : null}
        </div>
      ) : null}
      <Err text={errorMessage} />
    </RTextField>
  );
}

function SearchField({ label, description, value, defaultValue, onChange, onSubmit, placeholder, inputRef, ...rest }: SearchFieldProps) {
  return (
    <RSearchField
      className="brutal-field brutal-tf brutal-search"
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
      {label && <Label className="brutal-label brutal-tab">{label}</Label>}
      <div className="brutal-box">
        <span className="brutal-cell brutal-cell--icon">
          <Icon name="search" size={20} />
        </span>
        <Input ref={inputRef} className="brutal-input" placeholder={placeholder ?? 'Search'} />
        <Button className="brutal-cell brutal-cell--btn brutal-search__clear" aria-label="Clear search">
          <Icon name="close" size={16} />
        </Button>
      </div>
      <Desc text={description} />
    </RSearchField>
  );
}

const Minus = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" aria-hidden>
    <path d="M5 12h14" />
  </svg>
);
const Plus = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" aria-hidden>
    <path d="M5 12h14M12 5v14" />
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
      className="brutal-field brutal-tf brutal-num"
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
      {label && <Label className="brutal-label brutal-tab">{label}</Label>}
      <Group className="brutal-box">
        <Button slot="decrement" className="brutal-cell brutal-cell--btn brutal-num__btn">
          <Minus />
        </Button>
        <Input className="brutal-input brutal-input--num" />
        <Button slot="increment" className="brutal-cell brutal-cell--btn brutal-num__btn">
          <Plus />
        </Button>
      </Group>
      <Desc text={description} />
      <Err text={errorMessage} />
    </RNumberField>
  );
}

/*
 * OTP: RAC 1.23 has no OTP field. One real <input> (all focus, caret, paste, IME and
 * autofill behaviour stays native) is stretched invisibly over N display cells.
 * shortcut: no per-cell caret or mid-string editing; edits always act on the end of the value.
 */
function OtpField({
  label,
  description,
  errorMessage,
  length = 6,
  value,
  onChange,
  onComplete,
  inputMode = 'numeric',
  ...rest
}: OtpFieldProps) {
  const [inner, setInner] = useState('');
  const [focused, setFocused] = useState(false);
  const v = value ?? inner;
  const active = Math.min(v.length, length - 1);
  return (
    <RTextField
      className="brutal-field brutal-tf brutal-otp"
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
      {label && <Label className="brutal-label brutal-tab">{label}</Label>}
      <div className="brutal-otp__cells">
        {Array.from({ length }, (_, i) => (
          <span
            key={i}
            className="brutal-otp__cell"
            data-filled={i < v.length || undefined}
            data-active={(focused && i === active) || undefined}
            aria-hidden
          >
            {v[i] ?? ''}
          </span>
        ))}
        <Input
          className="brutal-otp__input"
          maxLength={length}
          inputMode={inputMode}
          autoComplete="one-time-code"
        />
      </div>
      <Desc text={description} />
      <Err text={errorMessage} />
    </RTextField>
  );
}

function TagField({
  label,
  description,
  errorMessage,
  suggestions = [],
  value,
  defaultValue,
  onChange,
  placeholder,
  ...rest
}: TagFieldProps) {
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
      className="brutal-field brutal-tf brutal-tags"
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
      {label && <Label className="brutal-label brutal-tab">{label}</Label>}
      <Group className="brutal-box brutal-box--tags">
        {tags.length > 0 && (
          <TagGroup className="brutal-taggroup" aria-label="Selected" onRemove={(keys) => set(tags.filter((t) => !keys.has(t)))}>
            <TagList className="brutal-taglist">
              {tags.map((t) => (
                <Tag key={t} id={t} textValue={t} className="brutal-chip">
                  {({ allowsRemoving }) => (
                    <>
                      <span>{t}</span>
                      {allowsRemoving && (
                        <Button slot="remove" className="brutal-chip__x" aria-label={`Remove ${t}`}>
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
          className="brutal-input brutal-input--tags"
          placeholder={tags.length ? '' : placeholder}
          onKeyDown={(e) => {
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
      </Group>
      <Desc text={description} />
      <Err text={errorMessage} />
      {suggestions.length > 0 && <PickList items={suggestions.filter((s) => !tags.includes(s.label))} empty="Enter adds your own" />}
    </ComboBox>
  );
}

export const textInput: Partial<ThemeComponents> = { TextField, SearchField, NumberField, OtpField, TagField };
