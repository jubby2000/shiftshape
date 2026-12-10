'use client';
/**
 * Tone symbols for Alert and ToastRegion, drawn in the style of SF Symbols'
 * filled "circle" family (info.circle.fill, checkmark.circle.fill,
 * exclamationmark.triangle.fill, xmark.octagon.fill): a solid shape with the
 * glyph knocked out through an SVG mask. Own drawings, not SF Symbols paths.
 * Color comes from the CSS tone variable (currentColor).
 */
import { useId } from 'react';
import type { Tone } from '@shiftshape/core';

const GLYPH: Record<Tone, { shape: string; glyph: React.ReactNode }> = {
  neutral: {
    shape: 'M12 2.5a9.5 9.5 0 100 19 9.5 9.5 0 000-19z',
    glyph: (
      <>
        <path d="M12 11v5.6" />
        <circle cx="12" cy="7.9" r="0.4" />
      </>
    ),
  },
  accent: {
    shape: 'M12 2.5a9.5 9.5 0 100 19 9.5 9.5 0 000-19z',
    glyph: (
      <>
        <path d="M12 11v5.6" />
        <circle cx="12" cy="7.9" r="0.4" />
      </>
    ),
  },
  positive: {
    shape: 'M12 2.5a9.5 9.5 0 100 19 9.5 9.5 0 000-19z',
    glyph: <path d="M7.6 12.4l3 3 5.8-6.4" />,
  },
  warning: {
    shape: 'M10.6 3.9a1.6 1.6 0 012.8 0l8 14.2a1.6 1.6 0 01-1.4 2.4H4a1.6 1.6 0 01-1.4-2.4z',
    glyph: (
      <>
        <path d="M12 9.5v4.6" />
        <circle cx="12" cy="16.9" r="0.4" />
      </>
    ),
  },
  critical: {
    shape: 'M8.6 2.5h6.8l6.1 6.1v6.8l-6.1 6.1H8.6l-6.1-6.1V8.6z',
    glyph: <path d="M12 7.2v5.6M12 16.3v.1" />,
  },
};

export function ToneSymbol({ tone = 'neutral' }: { tone?: Tone }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const g = GLYPH[tone];
  return (
    <svg className="glass-symbol" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden focusable="false">
      <mask id={id}>
        <path d={g.shape} fill="#fff" />
        <g fill="#000" stroke="#000" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          {g.glyph}
        </g>
      </mask>
      <rect width="24" height="24" fill="currentColor" mask={`url(#${id})`} />
    </svg>
  );
}

/** Apple activity indicator: N rounded spokes, opacity ramp from 1 to ~0.15. Steps once per spoke. */
export function Spinner({ spokes, size }: { spokes: 8 | 12; size: number }) {
  const w = spokes === 8 ? 3 : 2.2;
  return (
    <svg
      className={`glass-spinner glass-spinner--${spokes}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden
      focusable="false"
    >
      {Array.from({ length: spokes }, (_, i) => (
        <rect
          key={i}
          x={12 - w / 2}
          y="1.8"
          width={w}
          height={spokes === 8 ? 6.6 : 6.2}
          rx={w / 2}
          fill="currentColor"
          opacity={Math.max(0.16, 1 - (((spokes - i) % spokes) * 0.84) / (spokes - 1))}
          transform={`rotate(${(i * 360) / spokes} 12 12)`}
        />
      ))}
    </svg>
  );
}
