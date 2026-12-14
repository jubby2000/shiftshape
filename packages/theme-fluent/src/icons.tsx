'use client';
import type { ReactNode } from 'react';
import type { Theme } from '@shiftshape/core';

/*
 * Fluent 2 icon set, drawn in the style of Fluent System Icons (Regular): 20px grid with a 2px safe
 * margin (content lives in 2..18), 1.5px strokes, round caps and joins, outlined shapes. Paths are
 * original, not copied from the Fluent System Icons repo. Directional chevrons carry
 * .fluent-icon--dir so tokens.css mirrors them in RTL.
 */
const make =
  (body: ReactNode, cls?: string) =>
  ({ size = 20 }: { size?: number }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
      className={cls ? `fluent-icon--svg ${cls}` : 'fluent-icon--svg'}
    >
      {body}
    </svg>
  );

const dot = (cx: number, cy: number, r = 0.9) => <circle cx={cx} cy={cy} r={r} fill="currentColor" stroke="none" />;

/** Settings cog: 8 even teeth around a ring; the round stroke joins soften them, as in Fluent's Settings icon. */
function gear(): string {
  const pts: string[] = [];
  const teeth = 8;
  const R = 7.6;
  const r = 5.9;
  const w = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    for (const [d, rad] of [[-0.28, r], [-0.15, R], [0.15, R], [0.28, r]] as const) {
      const t = i * w + d * w;
      pts.push(`${(10 + rad * Math.sin(t)).toFixed(2)} ${(10 - rad * Math.cos(t)).toFixed(2)}`);
    }
  }
  return `M${pts.join('L')}Z`;
}

export const icons: Theme['icons'] = {
  add: make(<path d="M10 4v12M4 10h12" />),
  close: make(<path d="M5 5l10 10M15 5L5 15" />),
  check: make(<path d="M4.5 10.5l3.5 3.5 7.5-8" />),
  chevronDown: make(<path d="M5 7.5l5 5 5-5" />),
  chevronUp: make(<path d="M5 12.5l5-5 5 5" />),
  chevronStart: make(<path d="M12.5 5l-5 5 5 5" />, 'fluent-icon--dir'),
  chevronEnd: make(<path d="M7.5 5l5 5-5 5" />, 'fluent-icon--dir'),
  search: make(
    <>
      <circle cx={8.5} cy={8.5} r={5} />
      <path d="M12.3 12.3L16.5 16.5" />
    </>,
  ),
  calendar: make(
    <>
      <rect x={3} y={4} width={14} height={13} rx={2.5} />
      <path d="M3 8h14M7 2.5v3M13 2.5v3" />
    </>,
  ),
  clock: make(
    <>
      <circle cx={10} cy={10} r={7} />
      <path d="M10 6v4.2l2.8 1.8" />
    </>,
  ),
  menu: make(<path d="M3.5 5.5h13M3.5 10h13M3.5 14.5h13" />),
  more: make(
    <>
      {dot(4.5, 10, 1.1)}
      {dot(10, 10, 1.1)}
      {dot(15.5, 10, 1.1)}
    </>,
  ),
  settings: make(
    <>
      <circle cx={10} cy={10} r={2.5} />
      <path d={gear()} />
    </>,
  ),
  home: make(<path d="M3.5 9L10 3.5 16.5 9v7a1 1 0 0 1-1 1h-3.5v-5h-4v5H4.5a1 1 0 0 1-1-1z" />),
  person: make(
    <>
      <circle cx={10} cy={6.5} r={3} />
      <path d="M4 16.5c0-2.8 2.7-4.5 6-4.5s6 1.7 6 4.5" />
    </>,
  ),
  heart: make(<path d="M10 16.5S3.5 12.7 3.5 8.2A3.5 3.5 0 0 1 10 6.5a3.5 3.5 0 0 1 6.5 1.7c0 4.5-6.5 8.3-6.5 8.3z" />),
  star: make(<path d="M10 3l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L2.8 8.3l5-.7z" />),
  share: make(
    <>
      <path d="M10 12.5V3.5M6.5 7L10 3.5 13.5 7" />
      <path d="M5 10.5v5a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-5" />
    </>,
  ),
  trash: make(
    <>
      <path d="M3.5 5.5h13M8 5.5V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.5" />
      <path d="M5 5.5l.7 10a1.2 1.2 0 0 0 1.2 1.1h6.2a1.2 1.2 0 0 0 1.2-1.1l.7-10M8.3 9v4.5M11.7 9v4.5" />
    </>,
  ),
  edit: make(<path d="M12.5 4.5l3 3L7 16l-3.8.8L4 13zM11 6l3 3" />),
  info: make(
    <>
      <circle cx={10} cy={10} r={7} />
      <path d="M10 9.2v4.3" />
      {dot(10, 6.6)}
    </>,
  ),
  warning: make(
    <>
      <path d="M10 3.2L17.2 16a.6.6 0 0 1-.5.9H3.3a.6.6 0 0 1-.5-.9z" />
      <path d="M10 8v4" />
      {dot(10, 14.2)}
    </>,
  ),
  error: make(
    <>
      <circle cx={10} cy={10} r={7} />
      <path d="M7.5 7.5l5 5M12.5 7.5l-5 5" />
    </>,
  ),
  success: make(
    <>
      <circle cx={10} cy={10} r={7} />
      <path d="M6.8 10.3l2.4 2.4 4-4.6" />
    </>,
  ),
  mail: make(
    <>
      <rect x={2.5} y={4.5} width={15} height={11} rx={2} />
      <path d="M3 6l7 5 7-5" />
    </>,
  ),
  folder: make(<path d="M2.5 6a1.5 1.5 0 0 1 1.5-1.5h3.2l1.6 1.8H16A1.5 1.5 0 0 1 17.5 7.8V14A1.5 1.5 0 0 1 16 15.5H4A1.5 1.5 0 0 1 2.5 14z" />),
  file: make(
    <>
      <path d="M5 2.8h6l4 4V16a1.2 1.2 0 0 1-1.2 1.2H5A1.2 1.2 0 0 1 3.8 16V4A1.2 1.2 0 0 1 5 2.8z" transform="translate(.6 0)" />
      <path d="M11.6 2.8v4h4" transform="translate(.6 0)" />
    </>,
  ),
  bell: make(
    <>
      <path d="M5 13.5V9a5 5 0 0 1 10 0v4.5l1.5 1.5h-13z" />
      <path d="M8.3 16.8a1.9 1.9 0 0 0 3.4 0" />
    </>,
  ),
  bold: make(<path d="M6 3.5h4.2a2.9 2.9 0 0 1 0 5.8H6zM6 9.3h4.8a3.1 3.1 0 0 1 0 6.2H6z" />),
  italic: make(<path d="M8 3.5h6M6 16.5h6M11.5 3.5l-3 13" />),
  underline: make(<path d="M5.5 3v6.2a4.5 4.5 0 0 0 9 0V3M4 17h12" />),
  copy: make(
    <>
      <rect x={7} y={7} width={9.5} height={9.5} rx={1.8} />
      <path d="M13 7V5.3A1.8 1.8 0 0 0 11.2 3.5H5.3A1.8 1.8 0 0 0 3.5 5.3v5.9A1.8 1.8 0 0 0 5.3 13H7" />
    </>,
  ),
  download: make(
    <>
      <path d="M10 3.5v9M6.5 9L10 12.5 13.5 9" />
      <path d="M4 15.5h12" />
    </>,
  ),
  upload: make(<path d="M10 12.5v-9M6.5 7L10 3.5 13.5 7M4 15.5h12" />),
  sun: make(
    <>
      <circle cx={10} cy={10} r={3.25} />
      <path d="M10 2.5v1.5M10 16v1.5M2.5 10H4M16 10h1.5M4.7 4.7l1.06 1.06M14.24 14.24l1.06 1.06M4.7 15.3l1.06-1.06M14.24 5.76l1.06-1.06" />
    </>,
  ),
  moon: make(<path d="M16.5 11.8A6.75 6.75 0 1 1 8.2 3.5a5.4 5.4 0 0 0 8.3 8.3z" />),
  arrowUp: make(<path d="M10 16.5v-13M5 8.5l5-5 5 5" />),
  arrowDown: make(<path d="M10 3.5v13M5 11.5l5 5 5-5" />),
  filter: make(<path d="M3 5h14M5.5 10h9M8 15h4" />),
};
