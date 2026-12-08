/*
 * Small Carbon glyphs the navigation group needs that are not in the shared icon set.
 * Geometry on Carbon's 32px grid (shown at 16px), same as ../icons.tsx.
 */
const base = { viewBox: '0 0 32 32', 'aria-hidden': true, focusable: 'false' } as const;
const RING = 'M16 2a14 14 0 1014 14A14 14 0 0016 2zm0 26a12 12 0 1112-12 12 12 0 01-12 12z';

/** Launch: external link marker. */
export function Launch({ size = 16 }: { size?: number }) {
  return (
    <svg {...base} width={size} height={size} fill="currentColor">
      <path d="M26 28H6a2 2 0 01-2-2V6a2 2 0 012-2h10v2H6v20h20V16h2v10a2 2 0 01-2 2z" />
      <path d="M20 2v2h6.586L18 12.586 19.414 14 28 5.414V12h2V2z" />
    </svg>
  );
}

/** ProgressIndicator step glyphs: CheckmarkOutline, a ring with a dot (current), an empty ring. */
export function StepIcon({ state }: { state: 'complete' | 'current' | 'upcoming' }) {
  return (
    <svg {...base} width={16} height={16} fill="currentColor" className="carbon-steps__icon" data-state={state}>
      <path d={RING} />
      {state === 'complete' && <path d="M14 21.414l-5-5.001L10.413 15 14 18.586 21.585 11 23 12.415z" />}
      {state === 'current' && <circle cx={16} cy={16} r={6} />}
    </svg>
  );
}
