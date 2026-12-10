'use client';
import type { ReactNode } from 'react';
import type { IconName, Theme } from '@shiftshape/core';

/*
 * Carbon icon set, drawn from scratch in the style of @carbon/icons (carbondesignsystem.com/elements/icons):
 * a 32px grid shown at 16px (icon-size-01) or 20px (icon-size-02), so a 2px stroke on the grid is the
 * 1px hairline Carbon icons have at 16px and 1.25px at 20px. Geometry is precise and orthogonal or 45deg:
 * butt caps, mitre joins, no rounding except true circles and arcs. The four status icons are the filled
 * variants Carbon uses in notifications and field errors (ErrorFilled, CheckmarkFilled, InformationFilled,
 * WarningAltFilled): a solid glyph with the symbol knocked out (even-odd).
 * Directional chevrons carry .carbon-icon--dir so tokens.css mirrors them in RTL.
 */
const line =
  (body: ReactNode, cls?: string) =>
  ({ size = 16 }: { size?: number }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="butt"
      strokeLinejoin="miter"
      strokeMiterlimit={10}
      aria-hidden
      focusable="false"
      className={cls}
    >
      {body}
    </svg>
  );

const solid =
  (d: string) =>
  ({ size = 16 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="currentColor" fillRule="evenodd" aria-hidden focusable="false">
      <path d={d} />
    </svg>
  );

/** A regular star polygon, points at the top. */
function star(cx: number, cy: number, outer: number, inner: number, points = 5) {
  const pts: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI * i) / points - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(' ');
}

/** A cog outline: `teeth` square teeth between root radius and tip radius. */
function cog(cx: number, cy: number, tip: number, root: number, teeth = 8) {
  const step = (Math.PI * 2) / teeth;
  const half = step * 0.22; // half tooth width at the tip
  const base = step * 0.34; // half tooth width at the root
  const p = (r: number, a: number) => `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  const pts: string[] = [];
  for (let i = 0; i < teeth; i++) {
    const a = i * step - Math.PI / 2;
    pts.push(p(root, a - base - step * 0.16), p(root, a - base), p(tip, a - half), p(tip, a + half), p(root, a + base));
  }
  return pts.join(' ');
}

export const icons: Theme['icons'] = {
  add: line(<path d="M16 5v22M5 16h22" />),
  close: line(<path d="M7 7l18 18M25 7L7 25" />),
  check: line(<path d="M5 17l7 7L27 9" />),
  chevronDown: line(<path d="M7 12l9 9 9-9" />),
  chevronUp: line(<path d="M7 20l9-9 9 9" />),
  chevronStart: line(<path d="M20 7l-9 9 9 9" />, 'carbon-icon--dir'),
  chevronEnd: line(<path d="M12 7l9 9-9 9" />, 'carbon-icon--dir'),
  search: line(
    <>
      <circle cx={14} cy={14} r={9} />
      <path d="M20.5 20.5L28 28" />
    </>,
  ),
  calendar: line(
    <>
      <path d="M5 7h22v20H5zM5 13h22M10 3v7M22 3v7" />
    </>,
  ),
  clock: line(
    <>
      <circle cx={16} cy={16} r={12} />
      <path d="M16 8v8.5l5.5 3.5" />
    </>,
  ),
  menu: line(<path d="M4 8h24M4 16h24M4 24h24" />),
  more: ({ size = 16 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="currentColor" aria-hidden focusable="false">
      <circle cx={6} cy={16} r={2.5} />
      <circle cx={16} cy={16} r={2.5} />
      <circle cx={26} cy={16} r={2.5} />
    </svg>
  ),
  settings: line(
    <>
      <polygon points={cog(16, 16, 12.5, 9.5)} />
      <circle cx={16} cy={16} r={3.5} />
    </>,
  ),
  home: line(<path d="M3 16L16 4l13 12M7 13v14h18V13M13 27v-8h6v8" />),
  person: line(
    <>
      <circle cx={16} cy={9} r={5} />
      <path d="M26 28v-4a6 6 0 00-6-6h-8a6 6 0 00-6 6v4" />
    </>,
  ),
  heart: line(<path d="M16 27.2L5.7 16.9a7.3 7.3 0 0110.3-10.3 7.3 7.3 0 0110.3 10.3z" />),
  star: line(<polygon points={star(16, 17, 13, 5.4)} />),
  share: line(
    <>
      <circle cx={24} cy={7} r={3.5} />
      <circle cx={8} cy={16} r={3.5} />
      <circle cx={24} cy={25} r={3.5} />
      <path d="M11.1 14.2l9.8-5.6M11.1 17.8l9.8 5.6" />
    </>,
  ),
  trash: line(<path d="M4 8h24M12 8V4h8v4M7 8l1.2 20h15.6L25 8M13 13v10M19 13v10" />),
  edit: line(<path d="M4 28l1.8-7.4L21.7 4.7a2 2 0 012.8 0l2.8 2.8a2 2 0 010 2.8L11.4 26.2zM18.5 8l5.5 5.5M5.8 20.6l5.6 5.6" />),
  info: solid(
    'M16 3a13 13 0 100 26 13 13 0 000-26zM14.5 8h3v3h-3zM12.5 14h5v8H20v2.5h-7.5V22H15v-5.5h-2.5z',
  ),
  warning: solid('M16 3L30 28H2zM15 11.5h2v9h-2zM15 22.5h2v2.5h-2z'),
  error: solid('M16 3a13 13 0 100 26 13 13 0 000-26zM16 14.6l5.3-5.3 1.4 1.4-5.3 5.3 5.3 5.3-1.4 1.4-5.3-5.3-5.3 5.3-1.4-1.4 5.3-5.3-5.3-5.3 1.4-1.4z'),
  success: solid('M16 3a13 13 0 100 26 13 13 0 000-26zM14 21.8l-4.8-4.8 1.4-1.4 3.4 3.4 7.4-7.4 1.4 1.4z'),
  mail: line(<path d="M4 7h24v18H4zM4 8l12 10L28 8" />),
  folder: line(<path d="M4 7h9l3 3h12v16H4z" />),
  file: line(<path d="M7 4h12l6 6v18H7zM19 4v6h6" />),
  bell: line(<path d="M16 4v3M7 24l2-3v-7a7 7 0 0114 0v7l2 3zM13 27h6" />),
  bold: line(<path d="M9 5h9a5 5 0 010 10H9zM9 15h11a6 6 0 010 12H9z" />),
  italic: line(<path d="M13 5h11M8 27h11M20 5l-8 22" />),
  underline: line(<path d="M9 5v10a7 7 0 0014 0V5M6 28h20" />),
  copy: line(<path d="M11 11h16v17H11zM21 11V4H5v17h6" />),
  download: line(<path d="M16 4v18M8 15l8 8 8-8M5 28h22" />),
  upload: line(<path d="M16 22V5M8 13l8-8 8 8M5 28h22" />),
  sun: line(
    <>
      <circle cx={16} cy={16} r={6} />
      <path d="M16 2v4M16 26v4M2 16h4M26 16h4M6.1 6.1l2.83 2.83M23.07 23.07l2.83 2.83M6.1 25.9l2.83-2.83M23.07 8.93l2.83-2.83" />
    </>,
  ),
  moon: line(<path d="M27 19.2A11.5 11.5 0 1 1 12.8 5a9.2 9.2 0 0 0 14.2 14.2z" />),
  arrowUp: line(<path d="M16 28V5M7 14l9-9 9 9" />),
  arrowDown: line(<path d="M16 4v23M7 18l9 9 9-9" />),
  filter: line(<path d="M4 6h24L19 17v9l-6 3V17z" />),
};
