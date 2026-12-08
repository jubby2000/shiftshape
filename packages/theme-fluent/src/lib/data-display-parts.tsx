'use client';
import type { ReactNode } from 'react';
import { Checkbox as RCheckbox } from 'react-aria-components';

/* ---- Avatar helpers (react-avatar) */

/**
 * v9 `getHashCode` (react-avatar/src/utils/getHashCode.ts): the colorful avatar color is
 * `hash(name) % colors.length`, so a name always gets the same color.
 */
function hashCode(str: string): number {
  let h = 0;
  for (let len = str.length - 1; len >= 0; len--) {
    const ch = str.charCodeAt(len);
    const shift = len % 8;
    // eslint-disable-next-line no-bitwise
    h ^= (ch << shift) + (ch >> (8 - shift));
  }
  return h;
}

/**
 * The colorful set. v9 hashes over 30 named palettes; the theme token set (lib/tokens-data.ts) ships
 * the seven status palettes with Background2 / Foreground2, plus the brand tint is added as an eighth.
 * shortcut: 8 colors instead of 30, so two names that differ in v9 may share a color here; extend by
 * adding palettes to tokens-data.ts and to avatarColors, then to data-display.css.
 */
export const avatarColors = ['berry', 'darkOrange', 'green', 'lightGreen', 'marigold', 'red', 'yellow', 'brand'] as const;

export const avatarColor = (name: string) => avatarColors[Math.abs(hashCode(name)) % avatarColors.length];

/** v9 getInitials: first letter of the first and last word, ignoring text in parentheses. */
export function initials(name: string, firstOnly = false): string {
  const words = name
    .replace(/\([^)]*\)/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!words.length) return '';
  const first = [...words[0]][0] ?? '';
  const last = words.length > 1 ? [...words[words.length - 1]][0] ?? '' : '';
  return (firstOnly ? first : first + last).toUpperCase();
}

/** Glyphs drawn inside the presence badge (16px grid), as in PresenceBadge. */
const presenceGlyph: Record<string, ReactNode> = {
  online: <path d="M4.6 8.3l2.2 2.2 4.6-4.8" />,
  away: <path d="M8 4.6V8l2.3 1.5" />,
  offline: <path d="M5.6 5.6l4.8 4.8M10.4 5.6l-4.8 4.8" />,
  busy: null,
};

export function PresenceBadge({ status, size }: { status: 'online' | 'away' | 'busy' | 'offline'; size: number }) {
  return (
    <span className="fluent-presence" data-status={status} style={{ width: size, height: size }} aria-hidden>
      {size >= 12 && presenceGlyph[status] && (
        <svg viewBox="0 0 16 16" width="100%" height="100%" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          {presenceGlyph[status]}
        </svg>
      )}
    </span>
  );
}

/* ---- Badge / CounterBadge */

const toneClass = { neutral: 'neutral', accent: 'accent', positive: 'positive', warning: 'warning', critical: 'critical' } as const;

/** CounterBadge for numbers (99+ past `max`), Badge for short text, a 6px dot for nothing. */
export function BadgeMark({
  children,
  tone = 'accent',
  max = 99,
  size = 'medium',
}: {
  children?: ReactNode;
  tone?: keyof typeof toneClass;
  max?: number;
  size?: 'small' | 'medium';
}) {
  const empty = children === undefined || children === null || children === false || children === '';
  const text = typeof children === 'number' && children > max ? `${max}+` : children;
  return (
    <span
      className="fluent-badge"
      data-tone={toneClass[tone]}
      data-size={size}
      data-dot={empty || undefined}
      data-counter={typeof children === 'number' || undefined}
      role={empty ? 'status' : undefined}
      aria-label={empty ? 'New' : undefined}
    >
      {empty ? null : text}
    </span>
  );
}

/* ---- Table / List / Tree selection checkbox (the selection group's .fluent-checkbox markup) */

export function SelectionCheckbox() {
  return (
    <RCheckbox slot="selection" className="fluent-checkbox fluent-focus">
      {({ isSelected, isIndeterminate }) => (
        <span className="fluent-checkbox__box" aria-hidden>
          {isIndeterminate ? (
            <span className="fluent-checkbox__mixed" />
          ) : isSelected ? (
            <svg viewBox="0 0 12 12" width="12" height="12" className="fluent-checkbox__mark">
              <path d="M9.76 3.2c.3.29.32.76.04 1.06l-4.25 4.5a.75.75 0 0 1-1.08.02L2.22 6.53a.75.75 0 0 1 1.06-1.06l1.7 1.7 3.72-3.93a.75.75 0 0 1 1.06-.04z" fill="currentColor" />
            </svg>
          ) : null}
        </span>
      )}
    </RCheckbox>
  );
}

/** Sort arrow (v9 uses ArrowUp16Regular for ascending, rotated for descending). */
export const SortArrow = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M8 13V3M4 7l4-4 4 4" />
  </svg>
);
