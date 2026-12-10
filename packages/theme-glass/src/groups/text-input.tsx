'use client';
import { useRef, useState, type Ref } from 'react';
import {
  Button,
  ComboBox as RACComboBox,
  Input,
  ListBox,
  ListBoxItem,
  NumberField as RACNumberField,
  Popover,
  SearchField as RACSearchField,
  Tag,
  TagGroup,
  TagList,
  TextArea,
  TextField as RACTextField,
} from 'react-aria-components';
import type { ThemeComponents } from '@shiftshape/core';
import {
  cx,
  FieldFoot,
  FieldLabel,
  GlyphClear,
  GlyphDown,
  GlyphMinus,
  GlyphPlus,
  GlyphSearch,
  GlyphUp,
  GlyphXSmall,
} from '../lib/text-input-parts';

// Apple: TextField, SearchField, NumberField, OtpField, TagField.
// Styles: ../styles/text-input.css. One DOM for both platforms; metrics and look switch
// through the --gl-* platform tokens (macOS bezel field vs iOS filled rounded field).
//
// Sources: AppKit NSTextField regular 22pt / 13pt, rounded bezel (0.5px border, 1px inner
// shadow, 3px accent focus ring); NSSearchField (capsule bezel, 13pt); NSStepper
// (stacked up/down arrows); NSTokenField (rounded blue tokens). iOS: UITextField on
// secondarySystemFill (17pt, 44pt hit target), UISearchBar field on tertiarySystemFill
// (36pt), UIStepper (94x32 pill, divider, tertiarySystemFill). HIG "Text fields",
// "Search fields", "Steppers".

/** Clicking the padding of a field box focuses its input (the box looks like the field). */
function useBoxFocus() {
  const box = useRef<HTMLDivElement>(null);
  return {
    box,
    onMouseDown: (e: React.MouseEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input,textarea,button')) return;
      e.preventDefault();
      box.current?.querySelector<HTMLElement>('input,textarea')?.focus();
    },
  };
}

/** Intl throws RangeError on an invalid unit/currency; fall back to default formatting instead of crashing the tree. */
function safeFormat(o?: Intl.NumberFormatOptions) {
  if (!o) return o;
  try {
    new Intl.NumberFormat(undefined, o);
    return o;
  } catch {
    return undefined;
  }
}

/* --------------------------------------------------------------- TextField */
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
  rows = 3,
  iconStart,
  prefix,
  suffix,
  maxLength,
  showCount,
  autoFocus,
  inputRef,
}) => {
  const [inner, setInner] = useState(defaultValue ?? '');
  const v = value ?? inner;
  const f = useBoxFocus();
  return (
    <RACTextField
      className={cx('glass-field glass-tf', isMultiline && 'glass-tf--multi')}
      value={v}
      onChange={(x) => {
        setInner(x);
        onChange?.(x);
      }}
      isInvalid={isInvalid}
      isDisabled={isDisabled}
      isRequired={isRequired}
      isReadOnly={isReadOnly}
      name={name}
      type={type}
      maxLength={maxLength}
      autoFocus={autoFocus}
      aria-label={label ? undefined : ariaLabel}
    >
      {label && <FieldLabel required={isRequired}>{label}</FieldLabel>}
      <div className="glass-field__box" ref={f.box} onMouseDown={f.onMouseDown}>
        {iconStart && <span className="glass-field__icon" aria-hidden>{iconStart}</span>}
        {prefix && <span className="glass-field__affix" aria-hidden>{prefix}</span>}
        {isMultiline ? (
          <TextArea ref={inputRef as Ref<HTMLTextAreaElement>} className="glass-field__input" rows={rows} placeholder={placeholder} style={{ '--rows': rows } as React.CSSProperties} />
        ) : (
          <Input ref={inputRef as Ref<HTMLInputElement>} className="glass-field__input" placeholder={placeholder} />
        )}
        {suffix && <span className="glass-field__affix" aria-hidden>{suffix}</span>}
      </div>
      <FieldFoot
        description={description}
        errorMessage={errorMessage}
        count={showCount && maxLength ? `${v.length} / ${maxLength}` : undefined}
      />
    </RACTextField>
  );
};

/* ------------------------------------------------------------- SearchField */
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
  placeholder = 'Search',
  inputRef,
}) => {
  const f = useBoxFocus();
  return (
    <RACSearchField
      className="glass-field glass-sf"
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      onSubmit={onSubmit}
      isDisabled={isDisabled}
      isRequired={isRequired}
      isReadOnly={isReadOnly}
      name={name}
      aria-label={label ? undefined : (ariaLabel ?? 'Search')}
    >
      {label && <FieldLabel required={isRequired}>{label}</FieldLabel>}
      <div className="glass-field__box" ref={f.box} onMouseDown={f.onMouseDown}>
        <span className="glass-sf__glass" aria-hidden><GlyphSearch /></span>
        <Input ref={inputRef} className="glass-field__input" placeholder={placeholder} />
        <Button className="glass-sf__clear" aria-label="Clear search">
          <GlyphClear />
        </Button>
      </div>
      <FieldFoot description={description} withError={false} />
    </RACSearchField>
  );
};

/* ------------------------------------------------------------- NumberField */
// macOS: text field + NSStepper (stacked arrows). iOS: field + UIStepper (- | +).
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
}) => {
  const f = useBoxFocus();
  return (
    <RACNumberField
      className="glass-field glass-nf"
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      minValue={minValue}
      maxValue={maxValue}
      step={step}
      formatOptions={safeFormat(formatOptions)}
      isInvalid={isInvalid}
      isDisabled={isDisabled}
      isRequired={isRequired}
      isReadOnly={isReadOnly}
      name={name}
      aria-label={label ? undefined : ariaLabel}
    >
      {label && <FieldLabel required={isRequired}>{label}</FieldLabel>}
      <div className="glass-nf__row">
        <div className="glass-field__box" ref={f.box} onMouseDown={f.onMouseDown}>
          <Input className="glass-field__input" />
        </div>
        <div className="glass-nf__stepper">
          <Button slot="increment" className="glass-nf__btn glass-nf__btn--inc">
            <span className="gl-mac-only"><GlyphUp size={7} /></span>
            <span className="gl-ios-only"><GlyphPlus /></span>
          </Button>
          <Button slot="decrement" className="glass-nf__btn glass-nf__btn--dec">
            <span className="gl-mac-only"><GlyphDown size={7} /></span>
            <span className="gl-ios-only"><GlyphMinus /></span>
          </Button>
        </div>
      </div>
      <FieldFoot description={description} errorMessage={errorMessage} />
    </RACNumberField>
  );
};

/* ---------------------------------------------------------------- OtpField */
// One real <input autocomplete="one-time-code"> laid over N drawn cells, so browser/OS
// autofill, paste and screen readers see one field (RAC has no OTP part in 1.23).
// shortcut: the caret always sits at the end (no editing in the middle); fine for codes.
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
  const v = value ?? inner;
  const clean = (s: string) => (inputMode === 'numeric' ? s.replace(/\D/g, '') : s.replace(/\s/g, '')).slice(0, length);
  const active = Math.min(v.length, length - 1);
  return (
    <RACTextField
      className="glass-field glass-otp"
      value={v}
      onChange={(x) => {
        const c = clean(x);
        setInner(c);
        onChange?.(c);
        if (c.length === length && c !== v) onComplete?.(c);
      }}
      isInvalid={isInvalid}
      isDisabled={isDisabled}
      isRequired={isRequired}
      isReadOnly={isReadOnly}
      name={name}
      aria-label={label ? undefined : (ariaLabel ?? 'One-time code')}
    >
      {label && <FieldLabel required={isRequired}>{label}</FieldLabel>}
      <div className="glass-otp__cells" data-focused={focused || undefined}>
        {Array.from({ length }, (_, i) => (
          <span
            key={i}
            aria-hidden
            className="glass-otp__cell gl-squircle"
            data-filled={i < v.length || undefined}
            data-active={(focused && i === active) || undefined}
          >
            {v[i]}
          </span>
        ))}
        <Input
          className="glass-otp__input"
          inputMode={inputMode === 'numeric' ? 'numeric' : 'text'}
          autoComplete="one-time-code"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onSelect={(e) => {
            const el = e.currentTarget;
            if (el.selectionStart !== v.length || el.selectionEnd !== v.length) el.setSelectionRange(v.length, v.length);
          }}
        />
      </div>
      <FieldFoot description={description} errorMessage={errorMessage} />
    </RACTextField>
  );
};

/* ---------------------------------------------------------------- TagField */
// NSTokenField / Mail recipient field: rounded accent tokens followed by a text input.
// Built on RAC TagGroup (tokens, removal, keyboard) + ComboBox (typing, suggestions).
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
  const f = useBoxFocus();
  const set = (next: string[]) => {
    setInner(next);
    onChange?.(next);
  };
  const add = (raw: string) => {
    const t = raw.trim();
    if (t && !tags.includes(t)) set([...tags, t]);
    setText('');
  };
  const labelOf = (id: string) => suggestions.find((s) => String(s.id) === id)?.label ?? id;
  const open = suggestions.filter((s) => !tags.includes(String(s.id)));
  return (
    <RACComboBox
      className="glass-field glass-tagf"
      allowsCustomValue
      allowsEmptyCollection
      menuTrigger="focus"
      selectedKey={null}
      inputValue={text}
      onInputChange={setText}
      onSelectionChange={(k) => {
        if (k != null) add(String(k));
      }}
      isInvalid={isInvalid}
      isDisabled={isDisabled}
      isRequired={isRequired}
      isReadOnly={isReadOnly}
      name={name}
      aria-label={label ? undefined : (ariaLabel ?? 'Tags')}
    >
      {label && <FieldLabel required={isRequired}>{label}</FieldLabel>}
      <div className="glass-field__box glass-tagf__box" ref={f.box} onMouseDown={f.onMouseDown}>
        {tags.length > 0 && (
          <TagGroup
            aria-label={label ?? ariaLabel ?? 'Tags'}
            className="glass-tagf__group"
            onRemove={isReadOnly || isDisabled ? undefined : (keys) => set(tags.filter((t) => !keys.has(t)))}
          >
            <TagList className="glass-tagf__list" items={tags.map((t) => ({ id: t, name: labelOf(t) }))}>
              {(t) => (
                <Tag className="glass-token gl-squircle" textValue={t.name}>
                  {({ allowsRemoving }) => (
                    <>
                      <span className="glass-token__label">{t.name}</span>
                      {allowsRemoving && (
                        <Button slot="remove" className="glass-token__x" aria-label={`Remove ${t.name}`}>
                          <GlyphXSmall />
                        </Button>
                      )}
                    </>
                  )}
                </Tag>
              )}
            </TagList>
          </TagGroup>
        )}
        <Input
          className="glass-field__input glass-tagf__input"
          placeholder={tags.length ? undefined : placeholder}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ',') && text.trim() && !e.currentTarget.getAttribute('aria-activedescendant')) {
              e.preventDefault();
              add(text);
            } else if (e.key === 'Backspace' && !text && tags.length && !isReadOnly) {
              set(tags.slice(0, -1));
            }
          }}
        />
      </div>
      <FieldFoot description={description} errorMessage={errorMessage} />
      {open.length > 0 && (
        <Popover className="glass-lb gl-glass gl-m-regular" offset={6}>
          <ListBox className="glass-lb__list" items={open}>
            {(s) => (
              <ListBoxItem className="glass-lb__item" id={String(s.id)} textValue={s.label}>
                <span className="glass-lb__text">{s.label}</span>
              </ListBoxItem>
            )}
          </ListBox>
        </Popover>
      )}
    </RACComboBox>
  );
};

export const textInput: Partial<ThemeComponents> = { TextField, SearchField, NumberField, OtpField, TagField };
