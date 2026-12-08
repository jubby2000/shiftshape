'use client';
/**
 * Shared helpers for the overlays group (Dialog, Sheet, Popover, Tooltip, Menu,
 * ContextMenu, CommandPalette). Styles: styles/overlays.css.
 */
import { useCallback, useState } from 'react';

export const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(' ');

/** Controlled / uncontrolled open state, the shape every overlay prop pair needs. */
export function useOpenState(
  isOpen: boolean | undefined,
  onOpenChange: ((open: boolean) => void) | undefined,
): [boolean, (open: boolean) => void] {
  const [inner, setInner] = useState(false);
  const open = isOpen ?? inner;
  const set = useCallback(
    (next: boolean) => {
      if (isOpen === undefined) setInner(next);
      onOpenChange?.(next);
    },
    [isOpen, onOpenChange],
  );
  return [open, set];
}

/** Hairline-stroked SF-like glyphs used inside overlays (no dependency on the icon set's size). */
export function Chevron({ dir = 'end' }: { dir?: 'end' | 'down' | 'up' }) {
  const d = dir === 'down' ? 'M5 8l5 5 5-5' : dir === 'up' ? 'M5 12l5-5 5 5' : 'M7.5 4.5L13 10l-5.5 5.5';
  return (
    <svg className={dir === 'end' ? 'glass-icon-dir' : undefined} viewBox="0 0 20 20" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false">
      <path d={d} />
    </svg>
  );
}

export function CheckGlyph() {
  return (
    <svg viewBox="0 0 20 20" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false">
      <path d="M4.5 10.5l3.8 3.8L15.5 6" />
    </svg>
  );
}

export function XGlyph() {
  return (
    <svg viewBox="0 0 20 20" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden focusable="false">
      <path d="M6 6l8 8M14 6l-8 8" />
    </svg>
  );
}

export function SearchGlyph() {
  return (
    <svg viewBox="0 0 20 20" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden focusable="false">
      <circle cx="8.6" cy="8.6" r="5.4" />
      <path d="M12.7 12.7L17 17" />
    </svg>
  );
}

/**
 * Popover arrow: UIPopoverPresentationController / NSPopover use a ~20 x 10 tip
 * with a softly rounded apex. Drawn pointing up; CSS rotates it per placement.
 * It is its own sibling glass layer (same material, blur and saturation as the
 * body, clipped to the tip). The body surface is a sibling too, not the parent: a
 * backdrop-filter inside an element that already has one cannot see the page.
 */
export function PopoverArrow({ material }: { material: 'regular' | 'thick' }) {
  return <div className={`glass-popover__arrow gl-m-${material}`} aria-hidden />;
}
