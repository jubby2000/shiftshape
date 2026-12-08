/** Carbon glyphs for the data-display group (32px grid, shown at 16px). */
const base = { viewBox: '0 0 32 32', 'aria-hidden': true, focusable: 'false', fill: 'currentColor' } as const;

export const ArrowUp = ({ size = 16 }: { size?: number }) => (
  <svg {...base} width={size} height={size}>
    <path d="M16 4l9 9-1.4 1.4L17 7.8V28h-2V7.8l-6.6 6.6L7 13z" />
  </svg>
);

/** ArrowsVertical: the unsorted hint on a sortable column header. */
export const ArrowsVertical = ({ size = 16 }: { size?: number }) => (
  <svg {...base} width={size} height={size}>
    <path d="M27.6 20.6L24 24.2V4h-2v20.2l-3.6-3.6L17 22l6 6 6-6zM9 4L3 10l1.4 1.4L8 7.8V28h2V7.8l3.6 3.6L15 10z" />
  </svg>
);

/** Carbon's tree toggle: CaretDown (CSS rotates it to point at the end when collapsed). */
export const Caret = () => (
  <svg viewBox="0 0 16 16" width={16} height={16} aria-hidden focusable="false" fill="currentColor">
    <path d="M8 11L3 6h10z" />
  </svg>
);

export const ChevronDown = ({ size = 16 }: { size?: number }) => (
  <svg {...base} width={size} height={size}>
    <path d="M16 22L6 12l1.4-1.4 8.6 8.6 8.6-8.6L26 12z" />
  </svg>
);

export const Close = ({ size = 16 }: { size?: number }) => (
  <svg {...base} width={size} height={size}>
    <path d="M24 9.4L22.6 8 16 14.6 9.4 8 8 9.4 14.6 16 8 22.6 9.4 24 16 17.4 22.6 24 24 22.6 17.4 16z" />
  </svg>
);

export const ArrowRight = ({ size = 20 }: { size?: number }) => (
  <svg {...base} width={size} height={size}>
    <path d="M18 6l-1.4 1.4 7.6 7.6H4v2h20.2l-7.6 7.6L18 26l10-10z" />
  </svg>
);

/** Same markup as the Checkbox in groups/selection.tsx, so selection.css styles it. */
export const CheckBox = () => (
  <span className="carbon-check__box" aria-hidden>
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor">
      <path className="carbon-check__tick" d="M3.7 8.2l2.8 2.8 5.8-5.8" strokeWidth={1.5} />
      <path className="carbon-check__dash" d="M4 8h8" strokeWidth={2} />
    </svg>
  </span>
);
