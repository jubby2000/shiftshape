'use client';
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Sliding tab indicator.
 *
 * `barRef` is a relatively positioned wrapper that holds the RAC <TabList> and an indicator element
 * (`indicatorRef`). The hook finds the selected `[role=tab]`, measures either the tab or its
 * `.material-tab__content` child, and writes `--md-tab-x` / `--md-tab-w` on the bar. CSS moves the
 * indicator with the spatial-default spring. It re-measures when aria-selected changes, the bar
 * resizes, or the tab strip scrolls, so it works for controlled and uncontrolled RAC Tabs.
 * The first placement skips the transition (data-ready is set one frame later).
 *
 * Source of the geometry: material-web primary/secondary navigation tab tokens (indicator under the
 * label for primary, full tab width for secondary).
 */
export function useTabIndicator(barRef: RefObject<HTMLElement | null>, target: 'content' | 'tab') {
  useIsoLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const list = bar.querySelector<HTMLElement>('[role=tablist]');
    if (!list) return;
    let raf = 0;

    const measure = () => {
      const tab = list.querySelector<HTMLElement>('[role=tab][aria-selected=true]');
      if (!tab) {
        bar.removeAttribute('data-has-selection');
        return;
      }
      const el = (target === 'content' && tab.querySelector<HTMLElement>('.material-tab__content')) || tab;
      const b = bar.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      bar.style.setProperty('--md-tab-x', `${r.left - b.left}px`);
      bar.style.setProperty('--md-tab-w', `${r.width}px`);
      bar.setAttribute('data-has-selection', '');
      if (!bar.hasAttribute('data-ready')) {
        raf = requestAnimationFrame(() => bar.setAttribute('data-ready', ''));
      }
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
  }, [barRef, target]);
}

function scrollParent(el: HTMLElement | null): HTMLElement | null {
  for (let p = el?.parentElement ?? null; p; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY;
    if ((o === 'auto' || o === 'scroll') && p.scrollHeight > p.clientHeight) return p;
  }
  return null;
}

/**
 * True when content has scrolled under a top app bar: the bar then takes the
 * `on-scroll` container color and elevation (material-web app-bar tokens
 * on-scroll.container.color = surface-container, on-scroll.container.elevation = level2).
 * Uses the nearest scrolling ancestor; when the page itself scrolls it counts only once the bar is stuck to the top.
 */
export function useScrolled(ref: RefObject<HTMLElement | null>): boolean {
  const [scrolled, setScrolled] = useState(false);
  const last = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let sp = scrollParent(el);
    const update = () => {
      sp = scrollParent(el) ?? sp;
      const next = sp ? sp.scrollTop > 0 : window.scrollY > 0 && el.getBoundingClientRect().top <= 0.5;
      if (next !== last.current) {
        last.current = next;
        setScrolled(next);
      }
    };
    const target: HTMLElement | Window = sp ?? window;
    target.addEventListener('scroll', update, { passive: true });
    update();
    return () => target.removeEventListener('scroll', update);
  }, [ref]);
  return scrolled;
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
