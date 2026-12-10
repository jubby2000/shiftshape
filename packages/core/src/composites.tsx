'use client';
/**
 * Composite components: built in core from themed parts (Surface, Text,
 * Button, IconButton, SegmentedControl, Icon) plus the shared --ss-* tokens, so
 * they match every theme without each theme building them again. None of the
 * eight source design systems ships these as one component.
 *
 *   Stat               a metric tile: label, value, change
 *   Timeline           a vertical list of events
 *   ColorSchemeToggle  a light/dark switch
 *   FileField          a drop zone plus file picker with a file list
 *
 * Styles live in layout.css (.ss-stat, .ss-timeline, .ss-file*). A theme can
 * restyle them under its own [data-ss-theme] selector.
 */
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { DropZone, FileTrigger, type DropItem } from 'react-aria-components';
import type { Key, Tone } from './contract';
import { Button, IconButton, SegmentedControl, Surface, Text } from './components';
import { Icon } from './theme';
import { useLayout } from './layout-context';

/* ------------------------------------------------------------------ Stat */

export interface StatProps {
  /** What is measured, for example "Revenue". */
  label: string;
  /** The figure, already formatted, for example "$12,400" or "38". */
  value: ReactNode;
  /**
   * Change against a previous period. `direction` picks the arrow. `tone` defaults to
   * positive for 'up', critical for 'down' and muted for 'flat'; pass it when down is good.
   */
  delta?: { value: string; direction?: 'up' | 'down' | 'flat'; tone?: Tone };
  /** One short line under the value, for example "vs. last month". */
  description?: string;
  /** Icon shown next to the label. */
  icon?: ReactNode;
  /**
   * The tile's surface. 'base' drops the tile. Default 'raised' on a page and 'base' inside a
   * Card, Dialog or other surface, so a Stat in a Card does not draw a second card.
   */
  variant?: 'raised' | 'sunken' | 'base';
  /** 'sm' for dense dashboards and sidebars: a smaller value and tighter padding. Default 'md'. */
  size?: 'sm' | 'md';
}

const deltaTone = { up: 'positive', down: 'critical', flat: 'muted' } as const;

/** A metric tile: label, large value and an optional change. */
export function Stat({ label, value, delta, description, icon, variant: variantProp, size = 'md' }: StatProps) {
  const inSurface = useLayout().region === 'surface';
  const variant = variantProp ?? (inSurface ? 'base' : 'raised');
  const dir = delta?.direction ?? 'flat';
  const tone = delta?.tone ? (delta.tone === 'neutral' ? 'muted' : delta.tone) : deltaTone[dir];
  const body = (
    <div className="ss-stat" data-size={size} role="group" aria-label={label}>
      <div className="ss-stat__label">
        {icon && <span className="ss-stat__icon" aria-hidden>{icon}</span>}
        <Text variant="label" tone="muted" truncate>{label}</Text>
      </div>
      <div className="ss-stat__value">{value}</div>
      {(delta || description) && (
        <div className="ss-stat__foot">
          {delta && (
            // The arrow sits beside the Text, not inside it, so both lines of the foot share one text box and align.
            <span className="ss-stat__delta" style={{ color: `var(--ss-tone-${tone === 'muted' ? 'neutral' : tone})` }}>
              {dir !== 'flat' && <Icon name={dir === 'up' ? 'arrowUp' : 'arrowDown'} size={size === 'sm' ? 12 : 14} />}
              <Text size="sm" weight="medium" tone={tone}>
                {delta.value}
              </Text>
            </span>
          )}
          {description && <Text size="sm" tone="muted">{description}</Text>}
        </div>
      )}
    </div>
  );
  if (variant === 'base') return body;
  return size === 'sm' ? <Surface variant={variant} padding="sm">{body}</Surface> : <Surface variant={variant}>{body}</Surface>;
}

/* -------------------------------------------------------------- Timeline */

export interface TimelineItem {
  id: Key;
  /** What happened. */
  title: ReactNode;
  /** Details under the title. */
  description?: ReactNode;
  /** When it happened, already formatted, for example "Today, 9:41" or "Mar 3". */
  time?: string;
  /** Machine-readable time for the <time> element, for example an ISO date. */
  dateTime?: string;
  /** Icon in the marker instead of a dot. */
  icon?: ReactNode;
  /** Color of the dot. Default 'neutral'. */
  tone?: Tone;
}

export interface TimelineProps {
  /** The events, in the order to show them (usually newest first). */
  items: TimelineItem[];
  /** Accessible name for the list. */
  'aria-label'?: string;
  /**
   * 'horizontal' lays the events out left to right with the line along the top, for a few
   * milestones (shipping, onboarding). It scrolls sideways when the events do not fit.
   * For steps the user moves through, use Steps instead. Default 'vertical'.
   */
  orientation?: 'vertical' | 'horizontal';
}

/** A list of events with markers joined by a line. */
export function Timeline({ items, 'aria-label': ariaLabel, orientation = 'vertical' }: TimelineProps) {
  return (
    <ol className="ss-timeline" data-orientation={orientation} aria-label={ariaLabel}>
      {items.map((it) => (
        <li key={it.id} className="ss-timeline__item" data-ss-tone={it.tone ?? 'neutral'}>
          <span className="ss-timeline__marker" aria-hidden>
            {it.icon ? <span className="ss-timeline__icon">{it.icon}</span> : <span className="ss-timeline__dot" />}
          </span>
          <div className="ss-timeline__body">
            <div className="ss-timeline__head">
              <Text weight="medium">{it.title}</Text>
              {it.time && (
                <Text size="sm" tone="muted">
                  <time dateTime={it.dateTime}>{it.time}</time>
                </Text>
              )}
            </div>
            {it.description && (
              <Text size="sm" tone="muted" as="div">
                {it.description}
              </Text>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ----------------------------------------------------- ColorSchemeToggle */

type Scheme = 'light' | 'dark' | 'system';

export interface ColorSchemeToggleProps {
  /** The current choice. Pass the same value to ThemeProvider's colorScheme. */
  value: Scheme;
  /** Called with the new choice. */
  onChange: (value: Scheme) => void;
  /**
   * 'button': one icon button that flips between light and dark ('system' resolves to
   * what the OS shows now). 'segmented': Light, Dark and Auto. Default 'button'.
   */
  variant?: 'button' | 'segmented';
  /** Accessible name of the segmented control. Default 'Color scheme'. */
  'aria-label'?: string;
}

function subscribeScheme(cb: () => void) {
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}
function useSystemDark() {
  return useSyncExternalStore(
    subscribeScheme,
    () => window.matchMedia('(prefers-color-scheme: dark)').matches,
    () => false,
  );
}

/** Light/dark switch in the active theme's own controls. */
export function ColorSchemeToggle({ value, onChange, variant = 'button', 'aria-label': ariaLabel = 'Color scheme' }: ColorSchemeToggleProps) {
  const systemDark = useSystemDark();
  if (variant === 'segmented') {
    return (
      <SegmentedControl
        aria-label={ariaLabel}
        selectedKey={value}
        onSelectionChange={(k) => onChange(k as Scheme)}
        items={[
          { id: 'light', label: 'Light', icon: <Icon name="sun" /> },
          { id: 'dark', label: 'Dark', icon: <Icon name="moon" /> },
          { id: 'system', label: 'Auto' },
        ]}
      />
    );
  }
  const dark = value === 'dark' || (value === 'system' && systemDark);
  return (
    <IconButton
      icon={<Icon name={dark ? 'moon' : 'sun'} />}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      onPress={() => onChange(dark ? 'light' : 'dark')}
    />
  );
}

/* ------------------------------------------------------------- FileField */

export interface FileFieldProps {
  /** Visible label above the field. */
  label?: string;
  /** Help text under the drop zone, for example "PDF or DOCX, up to 5 MB". */
  description?: string;
  /** Shown and announced when isInvalid is true. */
  errorMessage?: string;
  /** Marks the value as invalid and shows `errorMessage`. */
  isInvalid?: boolean;
  /** Disables picking and dropping. */
  isDisabled?: boolean;
  /** Marks the field as required. */
  isRequired?: boolean;
  /** Name of the field in a native HTML form. The chosen files are submitted under it. */
  name?: string;
  /** Accessible name when there is no visible `label`. */
  'aria-label'?: string;
  /** Accepted types: MIME types ('image/*', 'application/pdf') or extensions ('.docx'). */
  accept?: string[];
  /** Lets the user pick or drop more than one file. */
  allowsMultiple?: boolean;
  /** Largest allowed file in bytes. Bigger files are refused with a message. */
  maxSize?: number;
  /** Controlled list of files. */
  value?: File[];
  /** Initial files when uncontrolled. */
  defaultValue?: File[];
  /** Called with the new list after a pick, a drop or a removal. */
  onChange?: (files: File[]) => void;
  /** Label of the pick button. Default 'Choose file' or 'Choose files'. */
  buttonLabel?: string;
}

function matches(file: { name: string; type: string }, accept?: string[]) {
  if (!accept?.length) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept.some((a) => {
    const x = a.trim().toLowerCase();
    if (x.startsWith('.')) return name.endsWith(x);
    if (x.endsWith('/*')) return type.startsWith(x.slice(0, -1));
    return type === x;
  });
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(kb < 10 * 1024 ? 1 : 0)} MB`;
}

/** Drop zone plus the theme's button for picking files, with the chosen files listed below. */
export function FileField({
  label,
  description,
  errorMessage,
  isInvalid,
  isDisabled,
  isRequired,
  name,
  'aria-label': ariaLabel,
  accept,
  allowsMultiple,
  maxSize,
  value,
  defaultValue,
  onChange,
  buttonLabel,
}: FileFieldProps) {
  const [inner, setInner] = useState<File[]>(defaultValue ?? []);
  const files = value ?? inner;
  const [refused, setRefused] = useState<string | undefined>();
  const hidden = useRef<HTMLInputElement>(null);
  const id = useId();
  const labelId = `${id}-label`;
  const helpId = `${id}-help`;

  const commit = (next: File[]) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  const add = (incoming: File[]) => {
    const ok: File[] = [];
    const problems: string[] = [];
    for (const f of incoming) {
      if (!matches(f, accept)) problems.push(`${f.name} is not an accepted file type.`);
      else if (maxSize !== undefined && f.size > maxSize) problems.push(`${f.name} is larger than ${formatSize(maxSize)}.`);
      else ok.push(f);
    }
    setRefused(problems.length ? problems.join(' ') : undefined);
    if (!ok.length) return;
    commit(allowsMultiple ? [...files, ...ok] : ok.slice(0, 1));
  };

  // Mirror the files into a real file input so a native form submits them.
  useEffect(() => {
    if (!name || !hidden.current || typeof DataTransfer === 'undefined') return;
    const dt = new DataTransfer();
    files.forEach((f) => dt.items.add(f));
    hidden.current.files = dt.files;
  }, [files, name]);

  const acceptedTypes = useMemo(() => accept?.filter((a) => !a.startsWith('.')), [accept]);
  const invalid = isInvalid || !!refused;
  const message = refused ?? (isInvalid ? errorMessage : undefined);
  const pick = buttonLabel ?? (allowsMultiple ? 'Choose files' : 'Choose file');

  return (
    <div className="ss-file" data-invalid={invalid || undefined} data-disabled={isDisabled || undefined}>
      {label && (
        <Text variant="label" weight="medium" as="div">
          <span id={labelId}>
            {label}
            {isRequired && <span aria-hidden> *</span>}
          </span>
        </Text>
      )}
      <DropZone
        className="ss-file__zone"
        isDisabled={isDisabled}
        aria-labelledby={label ? labelId : undefined}
        aria-label={label ? undefined : (ariaLabel ?? 'Files')}
        getDropOperation={(types) => {
          // Exact MIME types can be checked while dragging. Extensions and wildcards
          // ('image/*') can only be checked after the drop, in add().
          if (!acceptedTypes?.length || acceptedTypes.length !== accept?.length || acceptedTypes.some((t) => t.endsWith('/*'))) return 'copy';
          return acceptedTypes.some((t) => types.has(t)) ? 'copy' : 'cancel';
        }}
        onDrop={async (e) => {
          const items = e.items.filter((i: DropItem): i is Extract<DropItem, { kind: 'file' }> => i.kind === 'file');
          add(await Promise.all(items.map((i) => i.getFile())));
        }}
      >
        <span className="ss-file__icon" aria-hidden>
          <Icon name="upload" size={24} />
        </span>
        <Text size="sm" tone="muted" align="center">
          {allowsMultiple ? 'Drop files here, or' : 'Drop a file here, or'}
        </Text>
        <FileTrigger acceptedFileTypes={accept} allowsMultiple={allowsMultiple} onSelect={(list) => list && add(Array.from(list))}>
          <Button variant="secondary" size="sm" isDisabled={isDisabled}>
            {pick}
          </Button>
        </FileTrigger>
      </DropZone>
      {name && <input ref={hidden} type="file" name={name} multiple={allowsMultiple} hidden tabIndex={-1} aria-hidden />}
      {(description || message) && (
        <div id={helpId} className="ss-file__help" aria-live="polite">
          <Text size="sm" tone={message ? 'critical' : 'muted'}>{message ?? description}</Text>
        </div>
      )}
      {files.length > 0 && (
        <ul className="ss-file__list" aria-label="Chosen files">
          {files.map((f, i) => (
            <li key={`${f.name}-${f.size}-${i}`} className="ss-file__item">
              <span className="ss-file__item-icon" aria-hidden>
                <Icon name="file" size={18} />
              </span>
              <span className="ss-file__item-text">
                <Text truncate>{f.name}</Text>
                <Text size="sm" tone="muted">{formatSize(f.size)}</Text>
              </span>
              <IconButton
                icon={<Icon name="close" />}
                size="sm"
                aria-label={`Remove ${f.name}`}
                isDisabled={isDisabled}
                onPress={() => commit(files.filter((_, j) => j !== i))}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ------------------------------------------------------------ CodeBlock */

export interface CodeBlockProps {
  /** The code, as plain text. Line breaks and indentation are kept. */
  code: string;
  /** Language name shown in the corner, for example 'tsx'. Display only: no syntax colors. */
  language?: string;
  /** Shows a copy button. Default true. */
  showCopy?: boolean;
  /** Wraps long lines instead of scrolling sideways. Default false. */
  wrap?: boolean;
  /** Accessible name, for example 'Solution'. */
  'aria-label'?: string;
}

/** Preformatted code in the theme's mono font and code background, with a copy button. */
export function CodeBlock({ code, language, showCopy = true, wrap = false, 'aria-label': ariaLabel }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <figure className="ss-code" data-wrap={wrap || undefined} aria-label={ariaLabel}>
      {(language || showCopy) && (
        <div className="ss-code__bar">
          {language ? <span className="ss-code__lang">{language}</span> : <span />}
          {showCopy && (
            <IconButton
              size="sm"
              icon={<Icon name={copied ? 'check' : 'copy'} />}
              aria-label={copied ? 'Copied' : 'Copy code'}
              onPress={() => {
                void navigator.clipboard?.writeText(code).then(() => setCopied(true));
              }}
            />
          )}
        </div>
      )}
      <pre className="ss-code__pre" tabIndex={0}>
        <code>{code}</code>
      </pre>
    </figure>
  );
}

/* ------------------------------------------------------------ BulletList */

export interface BulletListProps {
  /** The items. Text or inline content; nest another BulletList for sub-points. */
  items: ReactNode[];
  /** Numbers instead of bullets. */
  ordered?: boolean;
  /** Space between items. Default 'xs'. */
  gap?: 'none' | '2xs' | 'xs' | 'sm';
}

/** A bulleted or numbered list of text, in the theme's body type. */
export function BulletList({ items, ordered, gap = 'xs' }: BulletListProps) {
  const Tag = ordered ? 'ol' : 'ul';
  return (
    <Tag className="ss-bullets" data-gap={gap}>
      {items.map((it, i) => (
        <li key={i} className="ss-bullets__item">
          <Text as="div">{it}</Text>
        </li>
      ))}
    </Tag>
  );
}

/* ------------------------------------------------------- DescriptionList */

export interface DescriptionListProps {
  /** Term and description pairs. */
  items: { term: ReactNode; description: ReactNode }[];
  /** 'columns': term beside its description (settings, specs). 'stacked': term above. Default 'columns'. */
  layout?: 'columns' | 'stacked';
}

/** Terms with their descriptions (a <dl>), for specs, metadata and key facts. */
export function DescriptionList({ items, layout = 'columns' }: DescriptionListProps) {
  return (
    <dl className="ss-dl" data-layout={layout}>
      {items.map((it, i) => (
        <div key={i} className="ss-dl__row">
          <dt>
            <Text tone="muted" as="div">{it.term}</Text>
          </dt>
          <dd>
            <Text as="div">{it.description}</Text>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/* ------------------------------------------------------------ Disclosure */

export interface DisclosureProps {
  /** Label of the toggle while the content is hidden, for example 'Show answer'. */
  label: string;
  /** Label while the content is shown, for example 'Hide answer'. Default: `label`. */
  openLabel?: string;
  /** The content that shows and hides. */
  children: ReactNode;
  /** Controlled open state. */
  isOpen?: boolean;
  /** Initial state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when it opens or closes. */
  onOpenChange?: (isOpen: boolean) => void;
}

/** One show/hide section: the theme's button toggles content below it. Lighter than a one-item Accordion. */
export function Disclosure({ label, openLabel, children, isOpen, defaultOpen = false, onOpenChange }: DisclosureProps) {
  const [inner, setInner] = useState(defaultOpen);
  const open = isOpen ?? inner;
  const id = useId();
  return (
    <div className="ss-disclosure" data-open={open || undefined}>
      <Button
        variant="ghost"
        size="sm"
        iconStart={
          <span className="ss-disclosure__chevron" aria-hidden>
            <Icon name="chevronDown" size={16} />
          </span>
        }
        aria-expanded={open}
        aria-controls={id}
        onPress={() => {
          if (isOpen === undefined) setInner(!open);
          onOpenChange?.(!open);
        }}
      >
        {open ? (openLabel ?? label) : label}
      </Button>
      <div id={id} className="ss-disclosure__panel" role="region" aria-label={label} hidden={!open}>
        <div className="ss-disclosure__content">{children}</div>
      </div>
    </div>
  );
}
