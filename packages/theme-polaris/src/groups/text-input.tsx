'use client';
import { useState, type CSSProperties, type Ref } from 'react';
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
  TextArea,
  TextField as RTextField,
} from 'react-aria-components';
import { Icon } from '@shiftshape/core';
import type { NumberFieldProps, OtpFieldProps, SearchFieldProps, TagFieldProps, TextFieldProps, ThemeComponents } from '@shiftshape/core';
import { cx } from '../lib/parts';
import { PickList } from '../lib/pickers-parts';
import { Affix, Backdrop, Err, Help } from '../lib/text-input-parts';

// Polaris: TextField, SearchField, NumberField, OtpField, TagField. Styles in ../styles/text-input.css.
//
// TextField, SearchField, NumberField and TagField are polaris-react TextField (prefix, suffix,
// prefix icon, clear button, spinner, characterCount, multiline, verticalContent) built on RAC
// fields. The contract has no connectedLeft/Right props, so Connected is not exposed.
// Polaris has no OTP component: the cells reuse the TextField Backdrop look, sized like a
// large control (40px).

const common = (p: { isDisabled?: boolean; isReadOnly?: boolean; isRequired?: boolean; isInvalid?: boolean; name?: string; 'aria-label'?: string }) => ({
  isDisabled: p.isDisabled,
  isReadOnly: p.isReadOnly,
  isRequired: p.isRequired,
  isInvalid: p.isInvalid,
  name: p.name,
  'aria-label': p['aria-label'],
});

const Lab = ({ text }: { text?: string }) => (text ? <Label className="polaris-label">{text}</Label> : null);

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
  const counter = showCount && maxLength ? (
    <span className="polaris-tf__count" aria-hidden>
      {count}/{maxLength}
    </span>
  ) : null;
  return (
    <RTextField
      className="polaris-field polaris-tf"
      value={value}
      defaultValue={defaultValue}
      onChange={(v) => {
        setLen(v.length);
        onChange?.(v);
      }}
      type={type}
      maxLength={maxLength}
      autoFocus={autoFocus}
      {...common(rest)}
    >
      <Lab text={label} />
      <div className={cx('polaris-tf__control', isMultiline && 'polaris-tf__control--multi')}>
        {iconStart && <span className="polaris-tf__icon">{iconStart}</span>}
        {prefix && <Affix side="prefix">{prefix}</Affix>}
        {isMultiline ? (
          <TextArea ref={inputRef as Ref<HTMLTextAreaElement>} className="polaris-tf__input" rows={rows} placeholder={placeholder} style={{ '--pl-rows': rows } as CSSProperties} />
        ) : (
          <Input ref={inputRef as Ref<HTMLInputElement>} className="polaris-tf__input" placeholder={placeholder} />
        )}
        {suffix && <Affix side="suffix">{suffix}</Affix>}
        {counter}
        <Backdrop />
      </div>
      <Help text={description} />
      <Err text={errorMessage} />
    </RTextField>
  );
}

/** Polaris XCircleIcon: filled disc with a cut-out cross. */
const ClearIcon = () => (
  <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden>
    <circle cx="10" cy="10" r="7" fill="currentColor" />
    <path d="M7.6 7.6l4.8 4.8M12.4 7.6l-4.8 4.8" stroke="var(--p-color-input-bg-surface)" strokeWidth="1.5" strokeLinecap="round" fill="none" />
  </svg>
);

function SearchField({ label, description, value, defaultValue, onChange, onSubmit, placeholder, inputRef, ...rest }: SearchFieldProps) {
  return (
    <RSearchField
      className="polaris-field polaris-tf polaris-search"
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
      <Lab text={label} />
      <div className="polaris-tf__control">
        <span className="polaris-tf__icon">
          <Icon name="search" size={20} />
        </span>
        <Input ref={inputRef} className="polaris-tf__input" placeholder={placeholder ?? 'Search'} />
        <Button className="polaris-tf__clear" aria-label="Clear">
          <ClearIcon />
        </Button>
        <Backdrop />
      </div>
      <Help text={description} />
    </RSearchField>
  );
}

/** Polaris spinner arrows: ChevronUp / ChevronDown filled carets inside the tertiary segments. */
const Caret = ({ up }: { up?: boolean }) => (
  <svg className="polaris-tf__spin-icon" viewBox="0 0 20 20" width="20" height="20" fill="currentColor" aria-hidden>
    {up ? <path d="M6.5 11.5l3.5-3.5 3.5 3.5z" /> : <path d="M6.5 8.5l3.5 3.5 3.5-3.5z" />}
  </svg>
);

function NumberField({ label, description, errorMessage, value, defaultValue, onChange, minValue, maxValue, step, formatOptions, ...rest }: NumberFieldProps) {
  // Intl throws on an unsupported unit; drop the options rather than crash the page.
  let fmt = formatOptions;
  try {
    if (fmt) new Intl.NumberFormat(undefined, fmt);
  } catch {
    fmt = undefined;
  }
  return (
    <RNumberField
      className="polaris-field polaris-tf polaris-num"
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      minValue={minValue}
      maxValue={maxValue}
      step={step}
      formatOptions={fmt}
      {...common(rest)}
    >
      <Lab text={label} />
      <Group className="polaris-tf__control">
        <Input className="polaris-tf__input" />
        <div className="polaris-tf__spinner">
          <Button slot="increment" className="polaris-tf__segment" aria-label="Increase">
            <Caret up />
          </Button>
          <Button slot="decrement" className="polaris-tf__segment" aria-label="Decrease">
            <Caret />
          </Button>
        </div>
        <Backdrop />
      </Group>
      <Help text={description} />
      <Err text={errorMessage} />
    </RNumberField>
  );
}

/*
 * OTP: RAC 1.23 has no OTP field. One real <input> (focus, caret, paste, IME and autofill stay
 * native) is stretched invisibly over N display cells.
 * shortcut: no per-cell caret or mid-string editing; edits act on the end of the value.
 */
function OtpField({ label, description, errorMessage, length = 6, value, onChange, onComplete, inputMode = 'numeric', ...rest }: OtpFieldProps) {
  const [inner, setInner] = useState('');
  const [focused, setFocused] = useState(false);
  const v = value ?? inner;
  const active = Math.min(v.length, length - 1);
  return (
    <RTextField
      className="polaris-field polaris-tf polaris-otp"
      value={v}
      onChange={(next) => {
        const clean = (inputMode === 'numeric' ? next.replace(/\D/g, '') : next).slice(0, length);
        setInner(clean);
        onChange?.(clean);
        if (clean.length === length) onComplete?.(clean);
      }}
      onFocusChange={setFocused}
      {...common(rest)}
      aria-label={rest['aria-label'] ?? (label ? undefined : 'One-time code')}
    >
      <Lab text={label} />
      <div className="polaris-otp__cells">
        {Array.from({ length }, (_, i) => (
          <span key={i} className="polaris-otp__cell" data-filled={i < v.length || undefined} data-active={(focused && i === active) || undefined} aria-hidden>
            {v[i] ?? ''}
          </span>
        ))}
        <Input className="polaris-otp__input" maxLength={length} inputMode={inputMode} autoComplete="one-time-code" />
      </div>
      <Help text={description} />
      <Err text={errorMessage} />
    </RTextField>
  );
}

/** Polaris combobox with multiple selection: TextField verticalContent holds the Tag list. */
function TagField({ label, description, errorMessage, suggestions = [], value, defaultValue, onChange, placeholder, ...rest }: TagFieldProps) {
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
      className="polaris-field polaris-tf polaris-tags"
      allowsCustomValue
      selectedKey={null}
      inputValue={text}
      onInputChange={setText}
      onSelectionChange={(k) => {
        if (k !== null) add(byId.get(String(k)) ?? String(k));
      }}
      {...common(rest)}
      aria-label={rest['aria-label'] ?? (label ? undefined : 'Tags')}
    >
      <Lab text={label} />
      <Group className="polaris-tf__control polaris-tf__control--vertical">
        {tags.length > 0 && (
          <TagGroup className="polaris-tf__vertical" aria-label="Selected" onRemove={(keys) => set(tags.filter((t) => !keys.has(t)))}>
            <TagList className="polaris-tf__taglist">
              {tags.map((t) => (
                <Tag key={t} id={t} textValue={t} className="polaris-tag">
                  {({ allowsRemoving }) => (
                    <>
                      <span className="polaris-tag__text">{t}</span>
                      {allowsRemoving && (
                        <Button slot="remove" className="polaris-tag__remove" aria-label={`Remove ${t}`}>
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
          className="polaris-tf__input"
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
        <Backdrop />
      </Group>
      <Help text={description} />
      <Err text={errorMessage} />
      {suggestions.length > 0 && <PickList items={suggestions.filter((s) => !tags.includes(s.label))} empty="Press Enter to add" />}
    </ComboBox>
  );
}

export const textInput: Partial<ThemeComponents> = { TextField, SearchField, NumberField, OtpField, TagField };
