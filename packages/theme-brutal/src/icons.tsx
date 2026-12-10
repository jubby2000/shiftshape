'use client';
import type { ReactNode } from 'react';
import type { IconName, Theme } from '@shiftshape/core';

/*
 * Brutal icon set. 24 grid, 2.5px stroke, square caps, mitered joins, no fills except
 * solid "dot" blocks. Shapes are angular on purpose (chamfered heart and person, octagon
 * error, square info) so the set reads as one system, not a rounded set made heavy.
 * Directional chevrons carry .brutal-icon--dir so tokens.css mirrors them in RTL.
 */
const make =
  (body: ReactNode, cls?: string) =>
  ({ size = 24 }: { size?: number }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="square"
      strokeLinejoin="miter"
      strokeMiterlimit={10}
      aria-hidden
      focusable="false"
      className={cls}
    >
      {body}
    </svg>
  );

const dot = (x: number, y: number) => <rect x={x} y={y} width={3.5} height={3.5} fill="currentColor" stroke="none" />;

export const icons: Theme['icons'] = {
  add: make(<path d="M12 4.5v15M4.5 12h15" />),
  close: make(<path d="M5 5l14 14M19 5L5 19" />),
  check: make(<path d="M4 12.5l5.5 5.5L20 6.5" />),
  chevronDown: make(<path d="M5 9l7 7 7-7" />),
  chevronUp: make(<path d="M5 15l7-7 7 7" />),
  chevronStart: make(<path d="M15 5l-7 7 7 7" />, 'brutal-icon--dir'),
  chevronEnd: make(<path d="M9 5l7 7-7 7" />, 'brutal-icon--dir'),
  search: make(
    <>
      <rect x={3.5} y={3.5} width={12} height={12} />
      <path d="M15 15l5.5 5.5" />
    </>,
  ),
  calendar: make(
    <>
      <rect x={3.5} y={5} width={17} height={15.5} />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </>,
  ),
  clock: make(
    <>
      <circle cx={12} cy={12} r={9} />
      <path d="M12 7v5.5l3.5 2" />
    </>,
  ),
  menu: make(<path d="M4 6h16M4 12h16M4 18h16" />),
  more: make(
    <>
      {dot(2.5, 10.25)}
      {dot(10.25, 10.25)}
      {dot(18, 10.25)}
    </>,
  ),
  settings: make(
    <>
      <path d="M3.5 7H8M13 7h7.5M3.5 17H13M18 17h2.5" />
      <rect x={8} y={4} width={5} height={6} />
      <rect x={13} y={14} width={5} height={6} />
    </>,
  ),
  home: make(<path d="M3 11.5L12 3.5l9 8M5.5 9.5v11h13v-11M10 20.5v-6h4v6" />),
  person: make(
    <>
      <rect x={8} y={3.5} width={8} height={8} />
      <path d="M4 20.5v-3l3.5-3.5h9l3.5 3.5v3z" />
    </>,
  ),
  heart: make(<path d="M12 20.5L3.5 12V7.5l3.5-3h3.5L12 6.5l1.5-2H17l3.5 3V12z" />),
  star: make(<path d="M12 3l2.8 6 6.7.7-5 4.5 1.5 6.8-6-3.4-6 3.4 1.5-6.8-5-4.5 6.7-.7z" />),
  share: make(<path d="M12 15V3.5M7.5 8L12 3.5 16.5 8M5 12v8.5h14V12" />),
  trash: make(<path d="M4 6.5h16M9 6.5v-3h6v3M6 6.5l1 14h10l1-14M10 11v6M14 11v6" />),
  edit: make(<path d="M4 20l1.2-5.2L16.2 3.8l4 4L9.2 18.8zM13.5 6.5l4 4" />),
  info: make(
    <>
      <rect x={3.5} y={3.5} width={17} height={17} />
      <path d="M12 11v6M12 7.25v.01" />
    </>,
  ),
  warning: make(<path d="M12 3.5l9.5 17h-19zM12 10v5M12 17.75v.01" />),
  error: make(<path d="M8 3.5h8L20.5 8v8L16 20.5H8L3.5 16V8zM12 8v5M12 16v.01" />),
  success: make(
    <>
      <circle cx={12} cy={12} r={9} />
      <path d="M7.5 12.5l3 3 6-6.5" />
    </>,
  ),
  mail: make(
    <>
      <rect x={3} y={5} width={18} height={14} />
      <path d="M3 6l9 7 9-7" />
    </>,
  ),
  folder: make(<path d="M3 6.5h6.5l2 2.5H21v11.5H3z" />),
  file: make(<path d="M5.5 3h9l4 4v14h-13zM14.5 3v4h4" />),
  bell: make(<path d="M6 17.5v-7L9 5.5h6l3 5v7M3.5 17.5h17M10 21h4" />),
  bold: make(<path d="M7 4v16M7 4.5h6a3.5 3.5 0 010 7H7M7 11.5h7.5a4 4 0 010 8H7" />),
  italic: make(<path d="M10 4h8M6 20h8M15 4L9 20" />),
  underline: make(<path d="M7 4v7a5 5 0 0010 0V4M5 20.5h14" />),
  copy: make(
    <>
      <rect x={8.5} y={8.5} width={12} height={12} />
      <path d="M8.5 15.5h-5v-12h12v5" />
    </>,
  ),
  download: make(<path d="M12 3.5v12M7 11l5 5 5-5M4 20.5h16" />),
  filter: make(<path d="M3.5 4.5h17L14 12.5V20l-4-2v-5.5z" />),
  upload: make(<path d="M12 15.5V4M7.5 8.5L12 4l4.5 4.5M5 19.5h14" />),
  sun: make(
    <>
      <circle cx={12} cy={12} r={4} />
      <path d="M12 2.75v2M12 19.25v2M2.75 12h2M19.25 12h2M5.46 5.46l1.41 1.41M17.13 17.13l1.41 1.41M5.46 18.54l1.41-1.41M17.13 6.87l1.41-1.41" />
    </>,
  ),
  moon: make(<path d="M20 14.2A8 8 0 1 1 9.8 4a6.4 6.4 0 0 0 10.2 10.2z" />),
  arrowUp: make(<path d="M12 19.5v-15M6 10.5l6-6 6 6" />),
  arrowDown: make(<path d="M12 4.5v15M6 13.5l6 6 6-6" />),
} satisfies Record<IconName, ReturnType<typeof make>>;
