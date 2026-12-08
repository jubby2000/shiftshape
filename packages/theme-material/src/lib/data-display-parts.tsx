'use client';
import type { ReactNode } from 'react';
import type { Tone } from '@shapeshift/core';

/**
 * Shared bits for the data-display and navigation groups.
 *
 * Badge: material-web `md.comp.badge.*` - small 6px dot, large 16px pill with label-small text,
 * both corner-full, error / on-error by default. Placement on an anchor follows Compose
 * Badge.kt: a dot sits flush in the anchor's top-end corner, a labelled badge starts 12dp before the
 * anchor's end edge and overlaps it by 14dp vertically (CSS: .material-badge-anchor).
 */
export function formatBadge(value: ReactNode, max = 99): ReactNode {
  return typeof value === 'number' && value > max ? `${max}+` : value;
}

const hasContent = (v: ReactNode) => v !== undefined && v !== null && v !== false && v !== '' && v !== true;

export function BadgeMark({ value, tone, max, anchored }: { value?: ReactNode; tone?: Tone; max?: number; anchored?: boolean }) {
  const labelled = hasContent(value);
  return (
    <span
      className={`material-badge material-badge--${tone ?? 'critical'}${labelled ? ' material-badge--large' : ''}${anchored ? ' material-badge--anchored' : ''}`}
      role={labelled ? 'status' : undefined}
    >
      {labelled ? formatBadge(value, max) : null}
    </span>
  );
}

/** Wraps an icon (or label) and pins a badge to its top-end corner. `badge` falsy renders no badge. */
export function Badged({ badge, children, label }: { badge?: number | string | boolean; children: ReactNode; label?: string }) {
  const show = badge !== undefined && badge !== false && badge !== 0 && badge !== '';
  return (
    <span className="material-badge-anchor">
      {children}
      {show && <BadgeMark anchored value={badge === true ? undefined : badge} />}
      {show && label && <span className="material-visually-hidden">{typeof badge === 'boolean' ? ', new' : `, ${badge} ${label}`}</span>}
    </span>
  );
}

/** Material Symbols Rounded 24px `arrow_upward`, used by table sorting. */
export function ArrowUpIcon({ size = 18 }: { size?: number }) {
  return (
    <svg className="material-icon" width={size} height={size} viewBox="0 -960 960 960" fill="currentColor" aria-hidden focusable="false">
      <path d="M440-647 256-463q-11 11-28 11t-28-11q-11-11-11-28t11-28l248-248q6-6 13-8.5t15-2.5q8 0 15 2.5t13 8.5l248 248q11 11 11 28t-11 28q-11 11-28 11t-28-11L520-647v447q0 17-11.5 28.5T480-160q-17 0-28.5-11.5T440-200v-447Z" />
    </svg>
  );
}

/** `arrow_outward` for external links. */
export function ArrowOutwardIcon({ size = 16 }: { size?: number }) {
  return (
    <svg className="material-icon" width={size} height={size} viewBox="0 -960 960 960" fill="currentColor" aria-hidden focusable="false">
      <path d="M696-648 252-204q-11 11-28 11t-28-11q-11-11-11-28t11-28l444-444H312q-17 0-28.5-11.5T272-744q0-17 11.5-28.5T312-784h408q17 0 28.5 11.5T760-744v408q0 17-11.5 28.5T720-296q-17 0-28.5-11.5T680-336v-312h16Z" />
    </svg>
  );
}

/** Animated check / dash for the selection checkbox in tables, lists and trees. Reuses the .material-checkbox CSS of the selection group. */
export function CheckboxMark() {
  return (
    <svg className="material-checkbox__mark" viewBox="0 0 18 18" aria-hidden focusable="false">
      <path className="material-checkbox__check" pathLength={1} d="M3.9 9.4 7.5 13 14.1 5.5" />
      <path className="material-checkbox__dash" pathLength={1} d="M4.5 9H13.5" />
    </svg>
  );
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
}

const AVATAR_TONES = ['primary', 'secondary', 'tertiary'] as const;
/** Stable tonal container per name: primary / secondary / tertiary container (list avatar uses primary-container). */
export function avatarTone(name: string): (typeof AVATAR_TONES)[number] {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return AVATAR_TONES[h % AVATAR_TONES.length];
}
