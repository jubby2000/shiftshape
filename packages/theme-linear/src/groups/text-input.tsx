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
import type { NumberFieldProps, OtpFieldProps, SearchFieldProps, TagFieldProps, TextFieldProps, ThemeComponents } from '@shiftshape/core';
import { FieldFoot, FieldHead, cx } from '../lib/parts';
import { Dot, PickList, labelColor } from '../lib/pickers-parts';

// Linear: TextField, SearchField, NumberField, OtpField, TagField. Styles in ../styles/text-input.css.
// Field box 32px (settings forms) / 28px (search and filter bars), 6px corner, 13px text.
// TagField is Linear's label picker: pill chips with a colour dot, suggestions with dots.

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
      className="ln-field ln-tf"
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
      <FieldHead label={label} />
      <div className={cx('ln-box', isMultiline && 'ln-box--multi')}>
        {iconStart && <span className="ln-box__icon">{iconStart}</span>}
        {prefix && <span className="ln-box__text">{prefix}</span>}
        {isMultiline ? (
          <TextArea ref={inputRef as Ref<HTMLTextAreaElement>} className="ln-input ln-input--multi" rows={rows} placeholder={placeholder} />
        ) : (
          <Input ref={inputRef as Ref<HTMLInputElement>} className="ln-input" placeholder={placeholder} />
        )}
        {suffix && <span className="ln-box__text">{suffix}</span>}
      </div>
      {(description || (showCount && maxLength)) && (
        <div className="ln-foot">
          {description ? <FieldHead description={description} /> : <span />}
          {showCount && maxLength ? (
            <span className="ln-count" data-full={count >= maxLength || undefined}>
              {count} / {maxLength}
            </span>
          ) : null}
        </div>
      )}
      <FieldFoot errorMessage={errorMessage} />
    </RTextField>
  );
}

function SearchField({ label, description, value, defaultValue, onChange, onSubmit, placeholder, inputRef, ...rest }: SearchFieldProps) {
  return (
    <RSearchField
      className="ln-field ln-tf ln-search"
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
      <FieldHead label={label} />
      <div className="ln-box ln-box--search">
        <span className="ln-box__icon">
          <Icon name="search" size={14} />
        </span>
        <Input ref={inputRef} className="ln-input" placeholder={placeholder ?? 'Search…'} />
        <Button className="ln-focusable ln-box__clear" aria-label="Clear search">
          <Icon name="close" size={12} />
        </Button>
      </div>
      <FieldHead description={description} />
    </RSearchField>
  );
}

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
      className="ln-field ln-tf ln-num"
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
      <FieldHead label={label} />
      <Group className="ln-box">
        <Input className="ln-input ln-input--num" />
        <span className="ln-num__steps">
          <Button slot="increment" className="ln-focusable ln-num__btn" aria-label="Increase">
            <Icon name="chevronUp" size={12} />
          </Button>
          <Button slot="decrement" className="ln-focusable ln-num__btn" aria-label="Decrease">
            <Icon name="chevronDown" size={12} />
          </Button>
        </span>
      </Group>
      <FieldHead description={description} />
      <FieldFoot errorMessage={errorMessage} />
    </RNumberField>
  );
}

/*
 * OTP: RAC 1.23 has no OTP field. One real <input> (focus, caret, paste, IME, autofill stay
 * native) is stretched invisibly over N display cells.
 * shortcut: no per-cell caret or mid-string editing; edits always act on the end of the value.
 */
function OtpField({ label, description, errorMessage, length = 6, value, onChange, onComplete, inputMode = 'numeric', ...rest }: OtpFieldProps) {
  const [inner, setInner] = useState('');
  const [focused, setFocused] = useState(false);
  const v = value ?? inner;
  const active = Math.min(v.length, length - 1);
  return (
    <RTextField
      className="ln-field ln-tf ln-otp"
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
      <FieldHead label={label} />
      <div className="ln-otp__cells">
        {Array.from({ length }, (_, i) => (
          <span key={i} className="ln-otp__cell" data-filled={i < v.length || undefined} data-active={(focused && i === active) || undefined} aria-hidden>
            {v[i] ?? ''}
          </span>
        ))}
        <Input className="ln-otp__input" maxLength={length} inputMode={inputMode} autoComplete="one-time-code" />
      </div>
      <FieldHead description={description} />
      <FieldFoot errorMessage={errorMessage} />
    </RTextField>
  );
}

/** Linear's label picker: chips with a colour dot, a free-text input, suggestions with dots. */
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
      className="ln-field ln-tf ln-tags"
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
      aria-label={rest['aria-label'] ?? (label ? undefined : 'Labels')}
    >
      <FieldHead label={label} />
      <Group className="ln-box ln-box--tags">
        {tags.length > 0 && (
          <TagGroup className="ln-taggroup" aria-label="Selected" onRemove={(keys) => set(tags.filter((t) => !keys.has(t)))}>
            <TagList className="ln-taglist">
              {tags.map((t) => (
                <Tag key={t} id={t} textValue={t} className="ln-focusable ln-chip">
                  {({ allowsRemoving }) => (
                    <>
                      <Dot color={labelColor(t)} />
                      <span className="ln-chip__text">{t}</span>
                      {allowsRemoving && (
                        <Button slot="remove" className="ln-chip__x" aria-label={`Remove ${t}`}>
                          <Icon name="close" size={10} />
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
          className="ln-input ln-input--tags"
          placeholder={tags.length ? 'Add label…' : (placeholder ?? 'Add label…')}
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
      <FieldHead description={description} />
      <FieldFoot errorMessage={errorMessage} />
      {suggestions.length > 0 && <PickList dots items={suggestions.filter((s) => !tags.includes(s.label))} empty="Press Enter to create" />}
    </ComboBox>
  );
}

export const textInput: Partial<ThemeComponents> = { TextField, SearchField, NumberField, OtpField, TagField };
