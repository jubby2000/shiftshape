'use client';
/**
 * iOS large-title collapse (UINavigationBar prefersLargeTitles). styles/navigation.css does the
 * drawing; this measures and, where needed, drives it.
 *
 * Always writes (px): --nb-c, how far the header scrolls before only the bar row is left (its
 * sticky top is minus this), and --nb-t, the large-title block height.
 * Driver 'css': the header is the first thing in its scroll container and the browser supports
 * scroll-driven animations, so animation-timeline: scroll() animates it with no JS per frame.
 * Driver 'js' (Safari/Firefox, or a bar further down the scroller): a passive scroll listener on
 * the nearest scrolling ancestor writes --nb-s (px scrolled into the collapse), --nb-p (0..1, the
 * large title gone) and --nb-bar (0..1, the bar material).
 */
import { useEffect, type RefObject } from 'react';

/** The bar material fades in over the last px of the collapse. */
const BAR_FADE = 12;

const scrolls = (el: Element) => /(auto|scroll|overlay)/.test(getComputedStyle(el).overflowY);

/** Nearest ancestor that scrolls, or null for the document. */
function scrollParent(el: HTMLElement): HTMLElement | null {
  for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
    if (scrolls(p) && p.scrollHeight > p.clientHeight) return p;
  }
  return null;
}

/** What animation-timeline: scroll(nearest) picks: the nearest ancestor whose overflow is not visible. */
function timelineScroller(el: HTMLElement): HTMLElement | null {
  for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
    if (!/^(visible|clip)$/.test(getComputedStyle(p).overflowY)) return p;
  }
  return null;
}

export function useLargeTitleCollapse(ref: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    const titles = el.querySelector<HTMLElement>(':scope > .glass-navbar__titles');
    const bar = el.querySelector<HTMLElement>(':scope > .glass-navbar__bar');
    const scroller = scrollParent(el);
    const target: HTMLElement | Window = scroller ?? window;
    const top = () => (scroller ? scroller.scrollTop : window.scrollY);
    const edge = () => (scroller ? scroller.getBoundingClientRect().top + scroller.clientTop : 0);
    const supportsTimeline = typeof CSS !== 'undefined' && CSS.supports('animation-timeline: scroll()');

    let c = 0; // collapse distance
    let t = 0; // large title height
    let natural = 0; // scroll offset at which the header's top reaches the scroller's top
    let css = false;
    /** Where the header's top would be without sticky: under its previous sibling, or at the
     * parent's content top. shortcut: assumes block/column flow; a header placed beside a
     * sibling in a row layout would need its own measuring element. */
    const staticTop = () => {
      const prev = el.previousElementSibling;
      const mt = parseFloat(getComputedStyle(el).marginTop) || 0;
      if (prev) return prev.getBoundingClientRect().bottom + (parseFloat(getComputedStyle(prev).marginBottom) || 0) + mt;
      const p = el.parentElement!;
      return p.getBoundingClientRect().top + p.clientTop + (parseFloat(getComputedStyle(p).paddingTop) || 0) + mt;
    };
    const measureNatural = () => {
      natural = staticTop() - edge() + top();
    };
    const measure = () => {
      t = titles?.offsetHeight ?? 0;
      c = Math.max(0, el.offsetHeight - (bar?.offsetHeight ?? 0));
      el.style.setProperty('--nb-t', `${t}px`);
      el.style.setProperty('--nb-c', `${c}px`);
      measureNatural();
      css = supportsTimeline && natural <= 1 && timelineScroller(el) === scroller;
      el.dataset.nbDriver = css ? 'css' : 'js';
    };

    let raf = 0;
    const update = () => {
      raf = 0;
      if (css || c <= 0) return;
      measureNatural();
      const s = Math.min(c, Math.max(0, top() - natural));
      el.style.setProperty('--nb-s', `${s}px`);
      el.style.setProperty('--nb-p', String(t > 0 ? Math.min(1, s / t) : 1));
      el.style.setProperty('--nb-bar', String(Math.min(1, Math.max(0, (s - c + BAR_FADE) / BAR_FADE))));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const ro = new ResizeObserver(() => {
      measure();
      onScroll();
    });

    measure();
    update();
    target.addEventListener('scroll', onScroll, { passive: true });
    ro.observe(el);
    return () => {
      target.removeEventListener('scroll', onScroll);
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
      delete el.dataset.nbDriver;
      for (const v of ['--nb-t', '--nb-c', '--nb-s', '--nb-p', '--nb-bar']) el.style.removeProperty(v);
    };
  }, [ref, enabled]);
}
