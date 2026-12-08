'use client';
import { useEffect, useLayoutEffect, type RefObject } from 'react';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Animated TabList indicator (react-tabs `animatedIndicator`: the selected tab's brand line slides to
 * the new tab instead of cutting). `barRef` wraps the RAC <TabList> and an indicator element. The hook
 * finds the selected `[role=tab]`, reads its box and writes `--fl-tab-x` / `--fl-tab-w` on the bar.
 * `inset` is the tab's horizontal padding: the v9 indicator spans the tab content, not the padding box
 * (`::after { left/right: spacingHorizontalMNudge }`). It re-measures on selection change, resize and
 * scroll. The first placement skips the transition (`data-ready` is set one frame later).
 */
export function useTabIndicator(barRef: RefObject<HTMLElement | null>, orientation: 'horizontal' | 'vertical' = 'horizontal') {
  useIsoLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar) return undefined;
    const list = bar.querySelector<HTMLElement>('[role=tablist]');
    if (!list) return undefined;
    let raf = 0;

    const measure = () => {
      const tab = list.querySelector<HTMLElement>('[role=tab][aria-selected=true]');
      if (!tab) {
        bar.removeAttribute('data-has-selection');
        return;
      }
      const b = bar.getBoundingClientRect();
      const r = tab.getBoundingClientRect();
      const cs = getComputedStyle(tab);
      if (orientation === 'horizontal') {
        const inset = parseFloat(cs.paddingInlineStart) || 0;
        bar.style.setProperty('--fl-tab-x', `${r.left - b.left + inset}px`);
        bar.style.setProperty('--fl-tab-w', `${Math.max(0, r.width - inset - (parseFloat(cs.paddingInlineEnd) || 0))}px`);
      } else {
        bar.style.setProperty('--fl-tab-x', `${r.top - b.top}px`);
        bar.style.setProperty('--fl-tab-w', `${r.height}px`);
      }
      bar.setAttribute('data-has-selection', '');
      if (!bar.hasAttribute('data-ready')) raf = requestAnimationFrame(() => bar.setAttribute('data-ready', ''));
    };

    measure();
    const mo = new MutationObserver(measure);
    mo.observe(list, { attributes: true, attributeFilter: ['aria-selected'], subtree: true });
    const ro = new ResizeObserver(measure);
    ro.observe(bar);
    list.querySelectorAll('[role=tab]').forEach((t) => ro.observe(t));
    list.addEventListener('scroll', measure, { passive: true });
    document.fonts?.ready.then(measure);
    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
      ro.disconnect();
      list.removeEventListener('scroll', measure);
    };
  }, [barRef, orientation]);
}

/** Page numbers with ellipses, e.g. 1 … 4 5 6 … 20. Ellipsis entries are -1 (start) and -2 (end). */
export function pageRange(page: number, total: number, siblings: number): number[] {
  const slots = siblings * 2 + 5; // first, last, current, two ellipses, siblings on each side
  if (total <= slots) return Array.from({ length: total }, (_, i) => i + 1);
  const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const left = Math.max(page - siblings, 1);
  const right = Math.min(page + siblings, total);
  const dotsLeft = left > 3;
  const dotsRight = right < total - 2;
  const block = 3 + 2 * siblings;
  if (!dotsLeft && dotsRight) return [...range(1, block), -2, total];
  if (dotsLeft && !dotsRight) return [1, -1, ...range(total - block + 1, total)];
  return [1, -1, ...range(left, right), -2, total];
}
