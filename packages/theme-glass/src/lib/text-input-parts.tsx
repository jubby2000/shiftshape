'use client';
/**
 * Shared bits for the Apple text-input and pickers groups: SF-Symbols-style glyphs
 * (drawn here, not copied) and the label / description / error trio.
 * Styles: styles/text-input.css (.glass-field*), styles/pickers.css.
 */
import type { ReactNode } from 'react';
import { FieldError, Label, Text } from 'react-aria-components';

export const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(' ');

const svg = (children: ReactNode, size = 16, vb = 16) => (
  <svg width={size} height={size} viewBox={`0 0 ${vb} ${vb}`} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false">
    {children}
  </svg>
);

/** magnifyingglass */
export const GlyphSearch = () => svg(<><circle cx="6.8" cy="6.8" r="4.6" /><path d="M10.4 10.4L14 14" /></>);
/** xmark.circle.fill */
export const GlyphClear = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden focusable="false">
    <circle cx="8" cy="8" r="8" fill="currentColor" />
    <path d="M5.4 5.4l5.2 5.2M10.6 5.4l-5.2 5.2" stroke="var(--gl-clear-x, #fff)" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);
/** chevron.up (7x4) */
export const GlyphUp = ({ size = 8 }: { size?: number }) => (
  <svg width={size} height={size * 0.6} viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false"><path d="M1 5l4-4 4 4" /></svg>
);
export const GlyphDown = ({ size = 8 }: { size?: number }) => (
  <svg width={size} height={size * 0.6} viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false"><path d="M1 1l4 4 4-4" /></svg>
);
/** chevron.up.chevron.down */
export const GlyphUpDown = ({ size = 8 }: { size?: number }) => (
  <svg width={size} height={size * 1.5} viewBox="0 0 10 15" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false"><path d="M1.4 5.2L5 1.6l3.6 3.6M1.4 9.8L5 13.4l3.6-3.6" /></svg>
);
export const GlyphPlus = () => svg(<path d="M8 2.5v11M2.5 8h11" />, 14);
export const GlyphMinus = () => svg(<path d="M2.5 8h11" />, 14);
export const GlyphCheck = () => svg(<path d="M2.8 8.6l3.3 3.3 7-8" strokeWidth="1.9" />, 14);
export const GlyphChevronLeft = () => svg(<path d="M10 2.5L4.5 8l5.5 5.5" strokeWidth="1.9" />, 14);
export const GlyphChevronRight = () => svg(<path d="M6 2.5L11.5 8 6 13.5" strokeWidth="1.9" />, 14);
export const GlyphCalendar = () => svg(<><rect x="2" y="3" width="12" height="11" rx="2.2" /><path d="M2 6.6h12M5.2 1.6v2.6M10.8 1.6v2.6" /></>, 16);
export const GlyphXSmall = () => svg(<path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />, 10);

/** Label above the control (RAC wires it to the input) */
export function FieldLabel({ children, required }: { children: ReactNode; required?: boolean }) {
  return (
    <Label className="glass-field__label">
      {children}
      {required && <span aria-hidden className="glass-field__req"> *</span>}
    </Label>
  );
}

/**
 * Description and error text under the control. `withError={false}` for fields with no
 * validation (SearchField): an always-empty FieldError makes React Aria's aria-describedby
 * differ between server and client (hydration mismatch).
 */
export function FieldFoot({ description, errorMessage, count, withError = true }: { description?: string; errorMessage?: string; count?: ReactNode; withError?: boolean }) {
  return (
    <>
      {description && (
        <Text slot="description" className="glass-field__desc">
          {description}
        </Text>
      )}
      {withError && <FieldError className="glass-field__error">{errorMessage}</FieldError>}
      {count && <span className="glass-field__count">{count}</span>}
    </>
  );
}
