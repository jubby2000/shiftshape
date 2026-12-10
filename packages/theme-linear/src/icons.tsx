'use client';
import type { ReactNode } from 'react';
import type { Theme } from '@shiftshape/core';

/*
 * Linear icon set, drawn from scratch (no Linear assets copied). Linear's UI icons are 16px,
 * outline, ~1.5px stroke, round caps and joins, with small radii on every corner (observed on
 * linear.app feature pages and the changelog). 16 grid; default size 16 (Linear's control icon).
 * Stroke width is `--ln-icon-stroke` (default 1.5) so a density or contrast rule can thin it.
 * Directional chevrons carry .ln-icon--dir so tokens.css mirrors them in RTL.
 */
const make =
  (body: ReactNode, cls?: string) =>
  ({ size = 16 }: { size?: number }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ strokeWidth: 'var(--ln-icon-stroke, 1.5)' }}
      aria-hidden
      focusable="false"
      className={cls}
    >
      {body}
    </svg>
  );

const dot = (cx: number, cy: number, r = 0.9) => <circle cx={cx} cy={cy} r={r} fill="currentColor" stroke="none" />;

/** Cog: 8 rounded teeth around a ring, generated once so the outline stays regular. */
function gear(): string {
  const pts: string[] = [];
  const teeth = 8;
  const R = 6.2;
  const r = 4.9;
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const w = (Math.PI * 2) / teeth;
    for (const [d, rad] of [[-0.3, r], [-0.17, R], [0.17, R], [0.3, r]] as const) {
      const t = a + d * w;
      pts.push(`${(8 + rad * Math.sin(t)).toFixed(2)} ${(8 - rad * Math.cos(t)).toFixed(2)}`);
    }
  }
  return `M${pts.join('L')}Z`;
}

export const icons: Theme['icons'] = {
  add: make(<path d="M8 3.25v9.5M3.25 8h9.5" />),
  close: make(<path d="M4 4l8 8M12 4l-8 8" />),
  check: make(<path d="M3.5 8.4l3 3 6-6.6" />),
  chevronDown: make(<path d="M4.25 6.25L8 10l3.75-3.75" />),
  chevronUp: make(<path d="M4.25 9.75L8 6l3.75 3.75" />),
  chevronStart: make(<path d="M9.75 4.25L6 8l3.75 3.75" />, 'ln-icon--dir'),
  chevronEnd: make(<path d="M6.25 4.25L10 8l-3.75 3.75" />, 'ln-icon--dir'),
  search: make(
    <>
      <circle cx="7" cy="7" r="4.4" />
      <path d="M10.3 10.3l3.2 3.2" />
    </>,
  ),
  calendar: make(
    <>
      <rect x="2.25" y="3.25" width="11.5" height="10.25" rx="2" />
      <path d="M2.25 6.5h11.5M5.5 2v2.5M10.5 2v2.5" />
    </>,
  ),
  clock: make(
    <>
      <circle cx="8" cy="8" r="5.75" />
      <path d="M8 4.9V8l2.1 1.4" />
    </>,
  ),
  menu: make(<path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" />),
  more: make(
    <>
      {dot(3.5, 8, 1)}
      {dot(8, 8, 1)}
      {dot(12.5, 8, 1)}
    </>,
  ),
  settings: make(
    <>
      <path d={gear()} />
      <circle cx="8" cy="8" r="2" />
    </>,
  ),
  home: make(<path d="M2.5 7.4L7.3 3a1 1 0 011.4 0l4.8 4.4v5.1a1 1 0 01-1 1H10V10H6v3.5H3.5a1 1 0 01-1-1z" />),
  person: make(
    <>
      <circle cx="8" cy="5.4" r="2.6" />
      <path d="M3 13.5c.4-2.5 2.4-3.9 5-3.9s4.6 1.4 5 3.9" />
    </>,
  ),
  heart: make(<path d="M8 13.4S2.4 10.3 2.4 6.2A2.9 2.9 0 018 5.1a2.9 2.9 0 015.6 1.1c0 4.1-5.6 7.2-5.6 7.2z" />),
  star: make(<path d="M8 2.4l1.8 3.6 4 .6-2.9 2.8.7 4L8 11.5l-3.6 1.9.7-4L2.2 6.6l4-.6z" />),
  share: make(<path d="M8 10V2.6M5.2 5.2L8 2.5l2.8 2.7M3.25 8.5v3.25a1.5 1.5 0 001.5 1.5h6.5a1.5 1.5 0 001.5-1.5V8.5" />),
  trash: make(<path d="M2.75 4.5h10.5M6.25 4.5V3.25a.75.75 0 01.75-.75h2a.75.75 0 01.75.75V4.5M4.25 4.5l.5 8a1.25 1.25 0 001.25 1.2h4a1.25 1.25 0 001.25-1.2l.5-8M6.7 7v3.8M9.3 7v3.8" />),
  edit: make(<path d="M9.4 3.6l3 3M2.75 13.25l.6-3 7-7a1.2 1.2 0 011.7 0l1.3 1.3a1.2 1.2 0 010 1.7l-7 7z" />),
  info: make(
    <>
      <circle cx="8" cy="8" r="5.75" />
      <path d="M8 7.4v3.3" />
      {dot(8, 5.3)}
    </>,
  ),
  warning: make(
    <>
      <path d="M7.1 2.9L2.3 11.4a1 1 0 00.9 1.5h9.6a1 1 0 00.9-1.5L8.9 2.9a1 1 0 00-1.8 0z" />
      <path d="M8 6.4v2.8" />
      {dot(8, 11.1)}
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
      <path d="M5.5 8.2l1.7 1.7 3.4-3.7" />
    </>,
  ),
  mail: make(
    <>
      <rect x="2.25" y="3.5" width="11.5" height="9" rx="2" />
      <path d="M2.8 5.2L8 8.9l5.2-3.7" />
    </>,
  ),
  folder: make(<path d="M2.25 4.5a1.25 1.25 0 011.25-1.25h2.4c.3 0 .6.13.8.35l.9 1h4.4A1.25 1.25 0 0113.25 6v5.75A1.25 1.25 0 0112 13H3.5a1.25 1.25 0 01-1.25-1.25z" />),
  file: make(<path d="M4.5 2.5h4l3.5 3.5v6.5a1 1 0 01-1 1h-6.5a1 1 0 01-1-1v-9a1 1 0 011-1zM8.5 2.7V6h3.3" />),
  bell: make(<path d="M8 2.5A3.5 3.5 0 004.5 6v2.6l-1.1 1.9a.5.5 0 00.4.75h8.4a.5.5 0 00.4-.75L11.5 8.6V6A3.5 3.5 0 008 2.5zM6.5 13.2a1.5 1.5 0 003 0" />),
  bold: make(<path d="M4.5 2.75h3.4a2.3 2.3 0 010 4.6H4.5zM4.5 7.35h4a2.65 2.65 0 010 5.3h-4z" />),
  italic: make(<path d="M6.5 2.75h5M4.5 13.25h5M9.5 2.75l-3 10.5" />),
  underline: make(<path d="M4.5 2.5v5a3.5 3.5 0 007 0v-5M3 13.5h10" />),
  copy: make(
    <>
      <rect x="5.5" y="5.5" width="8" height="8" rx="1.75" />
      <path d="M10.5 5.5V4.25a1.75 1.75 0 00-1.75-1.75H4.25A1.75 1.75 0 002.5 4.25v4.5a1.75 1.75 0 001.75 1.75H5.5" />
    </>,
  ),
  download: make(<path d="M8 2.75v7.5M5.1 7.5L8 10.4l2.9-2.9M3 12.5v.25a.75.75 0 00.75.75h8.5a.75.75 0 00.75-.75V12.5" />),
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
  filter: make(<path d="M2.5 4h11M4.5 8h7M6.5 12h3" />),
};
