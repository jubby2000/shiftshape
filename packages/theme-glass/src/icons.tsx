'use client';
import { createContext, useContext, type ReactNode } from 'react';
import type { IconName, Theme } from '@shiftshape/core';

/**
 * Filled glyphs, like SF Symbols' `.fill` variants. iOS tab bars draw their icons filled, so the
 * TabBar wraps its items in <GlassIconFill value>. Icons without a filled design keep the outline.
 */
const FillContext = createContext(false);
export const GlassIconFill = FillContext.Provider;

/**
 * SF Symbols-like set, drawn from scratch (not SF Symbols paths): 24 grid,
 * regular weight (1.6 stroke), round caps and joins, rounded corners.
 * Default size is 1em so containers size icons with font-size.
 */
function make(body: ReactNode, opts: { dir?: boolean; filled?: ReactNode } = {}) {
  return function GlassIcon({ size }: { size?: number }) {
    const s = size ?? '1em';
    // Filled: the same stroke (so the glyph keeps its size and soft corners) plus a fill.
    const filled = useContext(FillContext) && opts.filled;
    return (
      <svg
        width={s}
        height={s}
        viewBox="0 0 24 24"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        focusable="false"
        className={opts.dir ? 'glass-icon glass-icon-dir' : 'glass-icon'}
        style={{ flex: 'none' }}
      >
        {filled || body}
      </svg>
    );
  };
}
const P = ({ d }: { d: string }) => <path d={d} />;
/** A closed shape with holes (even-odd), for filled glyphs such as the gear's center. */
const H = ({ d }: { d: string }) => <path d={d} fillRule="evenodd" />;

/**
 * SF Symbols "gearshape": 8 even, broad teeth on a ring. Generated so every tooth matches;
 * the round stroke joins give the soft corners.
 */
function gear(): string {
  const teeth = 8;
  const R = 9.1; // tooth tips
  const r = 7.2; // body: short, broad teeth on a round body
  const w = (Math.PI * 2) / teeth;
  const at = (turns: number, rad: number) => {
    const t = turns * w;
    return `${(12 + rad * Math.sin(t)).toFixed(2)} ${(12 - rad * Math.cos(t)).toFixed(2)}`;
  };
  // Each tooth: flank up, arc along the tip circle, flank down, then arc along the body
  // circle to the next tooth, so the body reads as a circle, not a polygon.
  let d = `M${at(-0.29, r)}`;
  for (let i = 0; i < teeth; i++) {
    d += `L${at(i - 0.21, R)}A${R} ${R} 0 0 1 ${at(i + 0.21, R)}L${at(i + 0.29, r)}A${r} ${r} 0 0 1 ${at(i + 0.71, r)}`;
  }
  return `${d}Z`;
}
const dot = (cx: number, cy: number, r = 1) => <circle cx={cx} cy={cy} r={r} fill="currentColor" stroke="none" />;

export const icons: Theme['icons'] = {
  add: make(<P d="M12 5v14M5 12h14" />),
  close: make(<P d="M6.5 6.5l11 11M17.5 6.5l-11 11" />),
  check: make(<P d="M5 12.5l4.5 4.5L19 7.5" />),
  chevronDown: make(<P d="M6 9.5l6 6 6-6" />),
  chevronUp: make(<P d="M6 14.5l6-6 6 6" />),
  chevronStart: make(<P d="M14.5 6l-6 6 6 6" />, { dir: true }),
  chevronEnd: make(<P d="M9.5 6l6 6-6 6" />, { dir: true }),
  search: make(<><circle cx="10.5" cy="10.5" r="6" /><P d="M15 15l5 5" /></>),
  calendar: make(<><rect x="4" y="5.5" width="16" height="14.5" rx="3" /><P d="M4 10h16M8.5 3.5v4M15.5 3.5v4" /></>, {
    // SF "calendar" as a tab icon: solid header band, open page with day dots
    filled: (
      <>
        <H d="M7 5.5h10a3 3 0 013 3V17a3 3 0 01-3 3H7a3 3 0 01-3-3V8.5a3 3 0 013-3zM5.8 10.4V17A1.2 1.2 0 007 18.2h10a1.2 1.2 0 001.2-1.2v-6.6z" />
        <P d="M8.5 3.5v2M15.5 3.5v2" />
        {[8.5, 12, 15.5].map((x) => <circle key={`a${x}`} cx={x} cy="13.2" r="0.2" />)}
        {[8.5, 12].map((x) => <circle key={`b${x}`} cx={x} cy="16" r="0.2" />)}
      </>
    ),
  }),
  clock: make(<><circle cx="12" cy="12" r="8.5" /><P d="M12 7.5V12l3 2" /></>),
  menu: make(<P d="M4 7h16M4 12h16M4 17h16" />),
  more: make(<>{dot(6, 12, 1.5)}{dot(12, 12, 1.5)}{dot(18, 12, 1.5)}</>),
  settings: make(
    <>
      <P d={gear()} />
      <circle cx="12" cy="12" r="3.2" />
    </>,
    // gearshape.fill: solid cog with the center punched out
    { filled: <H d={`${gear()}M12 8.6a3.4 3.4 0 100 6.8 3.4 3.4 0 100-6.8z`} /> },
  ),
  home: make(<P d="M4 11l8-6.5 8 6.5M6 9.5V18a2 2 0 002 2h2.5v-5h3v5H16a2 2 0 002-2V9.5" />, {
    // house.fill: one closed shape, the door a notch from the bottom edge
    filled: <P d="M12 4.6l-7.6 6.2a.6.6 0 00.4 1.1H6V18a2 2 0 002 2h2.3v-5h3.4v5H16a2 2 0 002-2v-6.1h1.2a.6.6 0 00.4-1.1z" />,
  }),
  person: make(<><circle cx="12" cy="8" r="3.8" /><P d="M5 20c.5-3.8 3.4-6 7-6s6.5 2.2 7 6" /></>, {
    filled: <><circle cx="12" cy="8" r="3.8" /><P d="M5 20c.5-3.8 3.4-6 7-6s6.5 2.2 7 6z" /></>,
  }),
  heart: make(<P d="M12 19.5S4 14.8 4 9.3C4 6.6 6 5 8.2 5c1.6 0 3 .9 3.8 2.3C12.8 5.9 14.2 5 15.8 5 18 5 20 6.6 20 9.3c0 5.5-8 10.2-8 10.2z" />, {
    filled: <P d="M12 19.5S4 14.8 4 9.3C4 6.6 6 5 8.2 5c1.6 0 3 .9 3.8 2.3C12.8 5.9 14.2 5 15.8 5 18 5 20 6.6 20 9.3c0 5.5-8 10.2-8 10.2z" />,
  }),
  star: make(<P d="M12 4l2.35 5.1 5.55.6-4.15 3.75 1.2 5.5L12 16.2l-4.95 2.75 1.2-5.5L4.1 9.7l5.55-.6z" />, {
    filled: <P d="M12 4l2.35 5.1 5.55.6-4.15 3.75 1.2 5.5L12 16.2l-4.95 2.75 1.2-5.5L4.1 9.7l5.55-.6z" />,
  }),
  share: make(<P d="M12 3.5v11M8.5 7L12 3.5 15.5 7M8.5 10.5H8a2 2 0 00-2 2V18a2 2 0 002 2h8a2 2 0 002-2v-5.5a2 2 0 00-2-2h-.5" />),
  trash: make(<P d="M5 7h14M9.5 7V5a1 1 0 011-1h3a1 1 0 011 1v2M6.5 7l.8 11.2a1.5 1.5 0 001.5 1.3h6.4a1.5 1.5 0 001.5-1.3L17.5 7M10 11v5M14 11v5" />),
  edit: make(<P d="M4.5 19.5l1-4L16.8 4.2a1.8 1.8 0 012.5 0l.5.5a1.8 1.8 0 010 2.5L8.5 18.5zM14.5 6.5l3 3" />),
  info: make(<><circle cx="12" cy="12" r="8.5" /><P d="M12 11v5.5" />{dot(12, 7.9, 0.9)}</>),
  warning: make(<><P d="M12 4.5l8.3 14.3a1 1 0 01-.9 1.5H4.6a1 1 0 01-.9-1.5z" /><P d="M12 10v4.2" />{dot(12, 17.1, 0.9)}</>),
  error: make(<><circle cx="12" cy="12" r="8.5" /><P d="M9 9l6 6M15 9l-6 6" /></>),
  success: make(<><circle cx="12" cy="12" r="8.5" /><P d="M8.3 12.4l2.6 2.6 4.8-5.2" /></>),
  mail: make(<><rect x="3.5" y="5.5" width="17" height="13" rx="3" /><P d="M4.5 7.5l7.5 5.8 7.5-5.8" /></>),
  folder: make(<P d="M3.5 7.5a2 2 0 012-2h3.2l2 2.2h7.8a2 2 0 012 2v7.8a2 2 0 01-2 2h-13a2 2 0 01-2-2z" />, {
    filled: <P d="M3.5 7.5a2 2 0 012-2h3.2l2 2.2h7.8a2 2 0 012 2v7.8a2 2 0 01-2 2h-13a2 2 0 01-2-2z" />,
  }),
  file: make(<P d="M7 3.5h6.2l5.3 5.3v9.7a2 2 0 01-2 2H7a2 2 0 01-2-2v-13a2 2 0 012-2zM13 3.8V9h5.2" />),
  bell: make(<P d="M6 16.5V11a6 6 0 0112 0v5.5l1.5 1.5h-15zM10 20.3a2.2 2.2 0 004 0" />, {
    filled: <P d="M6 16.5V11a6 6 0 0112 0v5.5l1.5 1.5h-15zM10 20.3a2.2 2.2 0 004 0z" />,
  }),
  bold: make(<P d="M8 5v14M8 5h4.5a3.2 3.2 0 010 6.4H8M8 11.4h5.3a3.8 3.8 0 010 7.6H8" />),
  italic: make(<P d="M10 5h7M7 19h7M14.5 5l-5 14" />),
  underline: make(<P d="M7 4.5v7a5 5 0 0010 0v-7M5 20h14" />),
  copy: make(<><rect x="8.5" y="8.5" width="11" height="11" rx="2.5" /><P d="M15.5 8.5V7A2.5 2.5 0 0013 4.5H7A2.5 2.5 0 004.5 7v6A2.5 2.5 0 007 15.5h1.5" /></>),
  download: make(<P d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 19.5h14" />),
  filter: make(<P d="M4 7h16M7 12h10M10 17h4" />),
  upload: make(<P d="M12 15.5V4M7.5 8.5L12 4l4.5 4.5M5 19.5h14" />),
  sun: make(
    <>
      <circle cx={12} cy={12} r={4} />
      <P d="M12 2.75v2M12 19.25v2M2.75 12h2M19.25 12h2M5.46 5.46l1.41 1.41M17.13 17.13l1.41 1.41M5.46 18.54l1.41-1.41M17.13 6.87l1.41-1.41" />
    </>,
  ),
  moon: make(<P d="M20 14.2A8 8 0 1 1 9.8 4a6.4 6.4 0 0 0 10.2 10.2z" />),
  arrowUp: make(<P d="M12 19.5v-15M6 10.5l6-6 6 6" />),
  arrowDown: make(<P d="M12 4.5v15M6 13.5l6 6 6-6" />),
} satisfies Record<IconName, unknown>;
