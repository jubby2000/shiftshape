'use client';
import { useLayoutEffect, useRef, useState, type Ref } from 'react';
import {
  Button as RACButton,
  ComboBox as RACComboBox,
  Input,
  Label,
  NumberField as RACNumberField,
  SearchField as RACSearchField,
  Tag,
  TagGroup,
  TagList,
  Text,
  TextArea,
  TextField as RACTextField,
} from 'react-aria-components';
import { mergeRefs } from 'react-aria';
import type { Item, ThemeComponents } from '@shiftshape/core';
import { Ripple } from '../lib/ripple';
import { AddIcon, CloseIcon, SearchIcon } from '../icons';
import { RemoveIcon } from '../lib/text-input-icons';
import { FieldButtonInner, FieldContainer, FieldSupport, fieldButtonClass, fieldClass } from '../lib/text-input-shell';
import { FieldMenu } from '../lib/text-input-menu';

// Material 3 Expressive: TextField, SearchField, NumberField, OtpField, TagField.
// Styles for this group live in ../styles/text-input.css; shared field shell in ../lib/text-input-shell.tsx.

/* ----------------------------------------------------------------- TextField */

const TextField: ThemeComponents['TextField'] = ({
  label,
  description,
  errorMessage,
  isInvalid,
  isDisabled,
  isRequired,
  isReadOnly,
  name,
  'aria-label': ariaLabel,
  value,
  defaultValue,
  onChange,
  placeholder,
  type = 'text',
  isMultiline,
  rows = 2,
  iconStart,
  prefix,
  suffix,
  maxLength,
  showCount,
  autoFocus,
  inputRef,
}) => {
  const [inner, setInner] = useState(defaultValue ?? '');
  const text = value ?? inner;
  const area = useRef<HTMLTextAreaElement>(null);
  // Auto-grow: reset to auto, then take the content height. shortcut: no max height, upgrade by adding max-height + overflow auto.
  useLayoutEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [text, isMultiline, rows]);
  const ph = placeholder ?? (label ? ' ' : undefined);
  return (
    <RACTextField
      className={fieldClass('filled')}
      value={value}
      defaultValue={defaultValue}
      onChange={(v) => {
        setInner(v);
        onChange?.(v);
      }}
      type={type}
      isInvalid={isInvalid}
      isDisabled={isDisabled}
      isRequired={isRequired}
      isReadOnly={isReadOnly}
      name={name}
      maxLength={maxLength}
      autoFocus={autoFocus}
      aria-label={ariaLabel ?? (label ? undefined : 'Text field')}
    >
      <FieldContainer variant="filled" label={label} leading={iconStart} prefix={prefix} suffix={suffix} multiline={isMultiline}>
        {isMultiline ? (
          <TextArea ref={mergeRefs(area, inputRef as Ref<HTMLTextAreaElement>)} className="material-tf__input material-tf__input--area" rows={rows} placeholder={ph} />
        ) : (
          <Input ref={inputRef as Ref<HTMLInputElement>} className="material-tf__input" placeholder={ph} />
        )}
      </FieldContainer>
      <FieldSupport description={description} errorMessage={errorMessage} counter={showCount && maxLength ? `${text.length} / ${maxLength}` : undefined} />
    </RACTextField>
  );
};

/* --------------------------------------------------------------- SearchField */

const SearchField: ThemeComponents['SearchField'] = ({
  label,
  description,
  isDisabled,
  isRequired,
  isReadOnly,
  name,
  'aria-label': ariaLabel,
  value,
  defaultValue,
  onChange,
  onSubmit,
  placeholder,
  inputRef,
}) => (
  <RACSearchField
    className="material-search"
    value={value}
    defaultValue={defaultValue}
    onChange={onChange}
    onSubmit={onSubmit}
    isDisabled={isDisabled}
    isRequired={isRequired}
    isReadOnly={isReadOnly}
    name={name}
    aria-label={ariaLabel ?? (label ? undefined : 'Search')}
  >
    {label && <Label className="material-search__label">{label}</Label>}
    <div className="material-search__bar">
      <span className="material-search__icon" aria-hidden><SearchIcon size={24} /></span>
      <Input ref={inputRef} className="material-search__input" placeholder={placeholder ?? 'Search'} />
      <RACButton className="material-search__clear md-stateful" aria-label="Clear search">
        <Ripple centered />
        <CloseIcon size={24} />
      </RACButton>
    </div>
    {description && <Text slot="description" className="material-search__description">{description}</Text>}
  </RACSearchField>
);

/* --------------------------------------------------------------- NumberField */

const NumberField: ThemeComponents['NumberField'] = ({
  label,
  description,
  errorMessage,
  isInvalid,
  isDisabled,
  isRequired,
  isReadOnly,
  name,
  'aria-label': ariaLabel,
  value,
  defaultValue,
  onChange,
  minValue,
  maxValue,
  step,
  formatOptions,
}) => (
  <RACNumberField
    className={fieldClass('outlined', 'material-tf--number')}
    value={value}
    defaultValue={defaultValue}
    onChange={onChange}
    minValue={minValue}
    maxValue={maxValue}
    step={step}
    formatOptions={formatOptions}
    isInvalid={isInvalid}
    isDisabled={isDisabled}
    isRequired={isRequired}
    isReadOnly={isReadOnly}
    name={name}
    aria-label={ariaLabel ?? (label ? undefined : 'Number')}
  >
    <FieldContainer
      variant="outlined"
      label={label}
      trailing={
        <span className="material-tf__steppers">
          <RACButton slot="decrement" className={fieldButtonClass()} aria-label="Decrease">
            <FieldButtonInner><RemoveIcon size={24} /></FieldButtonInner>
          </RACButton>
          <RACButton slot="increment" className={fieldButtonClass()} aria-label="Increase">
            <FieldButtonInner><AddIcon size={24} /></FieldButtonInner>
          </RACButton>
        </span>
      }
    >
      <Input className="material-tf__input" placeholder={label ? ' ' : undefined} />
    </FieldContainer>
    <FieldSupport description={description} errorMessage={errorMessage} />
  </RACNumberField>
);

/* ------------------------------------------------------------------ OtpField */

/**
 * One real <input> (RAC TextField: label, description, validation, autofill, paste) sits invisibly
 * over N display boxes, the same technique as input-otp. The caret is pinned to the end so typing
 * and Backspace always act on the last box. Box look: M3 time-input selector (surface-container-highest,
 * corner-small, selected = primary-container + 2dp primary outline), md-comp-time-input.
 */
const OtpField: ThemeComponents['OtpField'] = ({
  label,
  description,
  errorMessage,
  isInvalid,
  isDisabled,
  isRequired,
  isReadOnly,
  name,
  'aria-label': ariaLabel,
  length = 6,
  value,
  onChange,
  onComplete,
  inputMode = 'numeric',
}) => {
  const [inner, setInner] = useState('');
  const [focused, setFocused] = useState(false);
  const text = value ?? inner;
  const set = (raw: string) => {
    const v = (inputMode === 'numeric' ? raw.replace(/\D/g, '') : raw.replace(/\s/g, '')).slice(0, length);
    setInner(v);
    onChange?.(v);
    if (v.length === length && v !== text) onComplete?.(v);
  };
  const active = Math.min(text.length, length - 1);
  return (
    <RACTextField
      className="material-otp"
      value={text}
      onChange={set}
      onFocusChange={setFocused}
      isInvalid={isInvalid}
      isDisabled={isDisabled}
      isRequired={isRequired}
      isReadOnly={isReadOnly}
      name={name}
      aria-label={ariaLabel ?? (label ? undefined : 'One-time code')}
    >
      {label && <Label className="material-otp__label">{label}</Label>}
      <div className="material-otp__boxes">
        {Array.from({ length }, (_, i) => (
          <span key={i} className="material-otp__box" data-active={(focused && i === active) || undefined} data-filled={i < text.length || undefined} aria-hidden>
            {text[i]}
            {focused && i === active && i >= text.length && <span className="material-otp__caret" />}
          </span>
        ))}
        <Input
          className="material-otp__input"
          inputMode={inputMode}
          autoComplete="one-time-code"
          onSelect={(e) => {
            const el = e.currentTarget;
            const n = el.value.length;
            if (el.selectionStart !== n || el.selectionEnd !== n) el.setSelectionRange(n, n);
          }}
        />
      </div>
      <FieldSupport description={description} errorMessage={errorMessage} />
    </RACTextField>
  );
};

/* ------------------------------------------------------------------ TagField */

const flatten = (items: Item[]): Item[] => items.flatMap((i) => (i.children?.length ? flatten(i.children) : [i]));

/**
 * Chips (M3 input chip: 32dp, corner-small, 1dp outline, md-comp-input-chip) inside a filled field,
 * followed by the real input of a RAC ComboBox that supplies the suggestions menu. Enter adds the typed
 * text, Backspace on an empty input removes the last chip.
 */
const TagField: ThemeComponents['TagField'] = ({
  label,
  description,
  errorMessage,
  isInvalid,
  isDisabled,
  isRequired,
  isReadOnly,
  name,
  'aria-label': ariaLabel,
  suggestions = [],
  value,
  defaultValue,
  onChange,
  placeholder,
}) => {
  const [inner, setInner] = useState<string[]>(defaultValue ?? []);
  const [text, setText] = useState('');
  const tags = value ?? inner;
  const fieldRef = useRef<HTMLDivElement>(null);
  const lastAdded = useRef<string | null>(null);
  const setTags = (next: string[]) => {
    setInner(next);
    onChange?.(next);
  };
  const add = (raw: string) => {
    const v = raw.trim();
    if (!v || tags.includes(v)) return;
    lastAdded.current = v;
    setTags([...tags, v]);
    setText('');
  };
  const remaining = suggestions
    .map((s) => (s.children?.length ? { ...s, children: s.children.filter((c) => !tags.includes(c.label)) } : s))
    .filter((s) => (s.children ? s.children.length > 0 : !tags.includes(s.label)));
  const byId = new Map(flatten(suggestions).map((s) => [s.id, s]));
  const canEdit = !isDisabled && !isReadOnly;
  const ph = tags.length ? undefined : (placeholder ?? (label ? ' ' : undefined));
  return (
    <RACComboBox
      className={fieldClass('filled', 'material-tagfield')}
      inputValue={text}
      onInputChange={(v) => {
        // RAC writes the chosen option's label into the input; the chip already took it.
        if (lastAdded.current !== null && v === lastAdded.current) {
          lastAdded.current = null;
          setText('');
        } else setText(v);
      }}
      selectedKey={null}
      onSelectionChange={(k) => {
        if (k == null) return;
        const it = byId.get(k as string | number);
        add(it ? it.label : String(k));
      }}
      allowsCustomValue
      isInvalid={isInvalid}
      isDisabled={isDisabled}
      isRequired={isRequired}
      isReadOnly={isReadOnly}
      name={name}
      aria-label={ariaLabel ?? (label ? undefined : 'Tags')}
    >
      <FieldContainer ref={fieldRef} variant="filled" label={label}>
        <TagGroup
          aria-label={`${label ?? ariaLabel ?? 'Tags'}, selected`}
          className="material-tagfield__group"
          onRemove={canEdit ? (keys) => setTags(tags.filter((t) => !keys.has(t))) : undefined}
        >
          <TagList className="material-tagfield__list">
            {tags.map((t) => (
              <Tag key={t} id={t} textValue={t} className="material-chip md-stateful">
                {({ allowsRemoving }) => (
                  <>
                    <Ripple />
                    <span className="material-chip__label">{t}</span>
                    {allowsRemoving && (
                      <RACButton slot="remove" className="material-chip__remove" aria-label={`Remove ${t}`}>
                        <CloseIcon size={18} />
                      </RACButton>
                    )}
                  </>
                )}
              </Tag>
            ))}
          </TagList>
        </TagGroup>
        <Input
          className="material-tf__input material-tagfield__input"
          placeholder={ph}
          onKeyDown={(e) => {
            if (!canEdit) return;
            if (e.key === 'Backspace' && !text && tags.length) setTags(tags.slice(0, -1));
            else if (e.key === 'Enter' && text.trim() && !e.currentTarget.getAttribute('aria-activedescendant')) add(text);
          }}
        />
      </FieldContainer>
      <FieldSupport description={description} errorMessage={errorMessage} />
      {remaining.length > 0 && <FieldMenu items={remaining} triggerRef={fieldRef} />}
    </RACComboBox>
  );
};

export const textInput: Partial<ThemeComponents> = { TextField, SearchField, NumberField, OtpField, TagField };
