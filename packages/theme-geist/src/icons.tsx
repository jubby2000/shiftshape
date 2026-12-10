'use client';
import type { ReactNode } from 'react';
import type { IconName, Theme } from '@shiftshape/core';

/**
 * Geist icon set, drawn on Geist's 16px grid (vercel.com/geist/icons: viewBox 0 0 16 16,
 * currentColor, rendered at 16px). Geist's own glyphs are filled outlines; these are drawn as
 * 1.5px round-capped strokes, which reads the same at 16px and scales cleanly with `size`.
 * Reuse: `import { GeistIcon } from '../icons'` to draw an extra glyph in the same style.
 */
export function GeistIcon({ size = 16, children }: { size?: number; children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
      style={{ flex: 'none', display: 'block' }}
    >
      {children}
    </svg>
  );
}

const make = (body: ReactNode) =>
  function Glyph({ size }: { size?: number }) {
    return <GeistIcon size={size}>{body}</GeistIcon>;
  };

const dot = (cx: number, cy: number, r = 0.75) => <circle cx={cx} cy={cy} r={r} fill="currentColor" stroke="none" />;

export const icons: Theme['icons'] = {
  add: make(<path d="M8 3v10M3 8h10" />),
  close: make(<path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />),
  check: make(<path d="M3 8.5l3.5 3.5L13 4.5" />),
  chevronDown: make(<path d="M4 6l4 4 4-4" />),
  chevronUp: make(<path d="M4 10l4-4 4 4" />),
  chevronStart: make(<path d="M10 4L6 8l4 4" />),
  chevronEnd: make(<path d="M6 4l4 4-4 4" />),
  search: make(
    <>
      <circle cx="7" cy="7" r="4.25" />
      <path d="M10.2 10.2l3.3 3.3" />
    </>,
  ),
  calendar: make(
    <>
      <rect x="2.25" y="3.25" width="11.5" height="10.5" rx="1.75" />
      <path d="M2.25 6.5h11.5M5.5 1.75v3M10.5 1.75v3" />
    </>,
  ),
  clock: make(
    <>
      <circle cx="8" cy="8" r="5.75" />
      <path d="M8 4.75V8l2 1.5" />
    </>,
  ),
  menu: make(<path d="M2 4.5h12M2 8h12M2 11.5h12" />),
  more: make(
    <>
      {dot(3.5, 8, 1)}
      {dot(8, 8, 1)}
      {dot(12.5, 8, 1)}
    </>,
  ),
  settings: make(
    <>
      <circle cx="8" cy="8" r="2" />
      <path d="M6.7 1.75h2.6l.4 1.7 1.2.7 1.65-.55 1.3 2.25-1.3 1.15v1.4l1.3 1.15-1.3 2.25-1.65-.55-1.2.7-.4 1.7H6.7l-.4-1.7-1.2-.7-1.65.55-1.3-2.25 1.3-1.15v-1.4L2.15 5.5l1.3-2.25 1.65.55 1.2-.7z" />
    </>,
  ),
  home: make(<path d="M2.25 7L8 2l5.75 5v6.75H9.75V9.5h-3.5v4.25h-4z" />),
  person: make(
    <>
      <circle cx="8" cy="5.25" r="2.75" />
      <path d="M2.75 13.75c0-2.6 2.4-4.25 5.25-4.25s5.25 1.65 5.25 4.25" />
    </>,
  ),
  heart: make(<path d="M8 13.5S2.25 10 2.25 6A3 3 0 0 1 8 4.8 3 3 0 0 1 13.75 6C13.75 10 8 13.5 8 13.5z" />),
  star: make(<path d="M8 1.9l1.8 3.7 4.05.55-2.95 2.85.7 4.05L8 11.15 4.4 13.05l.7-4.05L2.15 6.15l4.05-.55z" />),
  share: make(<path d="M8 10V2.25M5 5l3-3 3 3M3.25 7.5v5.25h9.5V7.5" />),
  trash: make(<path d="M2.5 4h11M6 4V2.5h4V4M3.75 4l.6 9.25h7.3L12.25 4M6.75 6.75v4M9.25 6.75v4" />),
  edit: make(<path d="M10.5 2.5l3 3-8 8h-3v-3zM9 4l3 3" />),
  info: make(
    <>
      <circle cx="8" cy="8" r="5.75" />
      <path d="M8 7.25v3.5" />
      {dot(8, 5.2, 0.6)}
    </>,
  ),
  warning: make(
    <>
      <path d="M8 2.25l6 10.5H2z" />
      <path d="M8 6.5v3" />
      {dot(8, 11.1, 0.6)}
    </>,
  ),
  error: make(
    <>
      <circle cx="8" cy="8" r="5.75" />
      <path d="M5.9 5.9l4.2 4.2M10.1 5.9l-4.2 4.2" />
    </>,
  ),
  success: make(
    <>
      <circle cx="8" cy="8" r="5.75" />
      <path d="M5.25 8.25l1.9 1.9 3.6-3.9" />
    </>,
  ),
  mail: make(
    <>
      <rect x="1.75" y="3.25" width="12.5" height="9.5" rx="1.75" />
      <path d="M2.25 4.5L8 9l5.75-4.5" />
    </>,
  ),
  folder: make(<path d="M1.75 4.25a1 1 0 0 1 1-1h3.1l1.4 1.75h5a1 1 0 0 1 1 1v6.5a1 1 0 0 1-1 1h-9.5a1 1 0 0 1-1-1z" />),
  file: make(<path d="M4 1.75h4.75l3.25 3.25v8.5a.75.75 0 0 1-.75.75h-7.25a.75.75 0 0 1-.75-.75V2.5A.75.75 0 0 1 4 1.75zM8.5 1.75v3.5H12" />),
  bell: make(<path d="M4 6.5a4 4 0 0 1 8 0c0 3 1.25 4.25 1.5 4.5h-11C2.75 10.75 4 9.5 4 6.5zM6.5 13a1.5 1.5 0 0 0 3 0" />),
  bold: make(<path d="M4.5 2.5h4a2.5 2.5 0 0 1 0 5h-4zM4.5 7.5H9a2.5 2.5 0 0 1 0 5H4.5z" />),
  italic: make(<path d="M6.5 2.5h5M4.5 13.5h5M9.75 2.5l-3.5 11" />),
  underline: make(<path d="M4.5 2.5v5a3.5 3.5 0 0 0 7 0v-5M3 14h10" />),
  copy: make(
    <>
      <rect x="5.25" y="5.25" width="8.5" height="8.5" rx="1.5" />
      <path d="M10.75 5.25V3.75a1.5 1.5 0 0 0-1.5-1.5h-5a1.5 1.5 0 0 0-1.5 1.5v5a1.5 1.5 0 0 0 1.5 1.5h1.5" />
    </>,
  ),
  download: make(<path d="M8 2v8.5M4.75 7.5L8 10.75 11.25 7.5M2.75 13.25h10.5" />),
  filter: make(<path d="M2 3.5h12M4.25 8h7.5M6.5 12.5h3" />),
  upload: make(<path d="M8 10.25V2.25M4.75 5.5L8 2.25l3.25 3.25M2.75 13.25h10.5" />),
  sun: make(
    <>
      <circle cx={8} cy={8} r={2.75} />
      <path d="M8 1.5v1.25M8 13.25v1.25M1.5 8h1.25M13.25 8h1.25M3.4 3.4l.88.88M11.72 11.72l.88.88M3.4 12.6l.88-.88M11.72 4.28l.88-.88" />
    </>,
  ),
  moon: make(<path d="M13.5 9.6A5.75 5.75 0 1 1 6.4 2.5a4.6 4.6 0 0 0 7.1 7.1z" />),
  arrowUp: make(<path d="M8 13.25V2.75M3.75 7L8 2.75 12.25 7" />),
  arrowDown: make(<path d="M8 2.75v10.5M3.75 9L8 13.25 12.25 9" />),
} satisfies Record<IconName, unknown>;
