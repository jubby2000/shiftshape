'use client';
import { createElement, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { neutralVars } from './scheme';

/**
 * Linear Root. Generates the neutral palette (surfaces, text, borders, fills) from base + contrast
 * in OKLCH (lib/scheme.ts) and writes it as `--ln-*` variables. Accent roles come from
 * `--ss-accent` in tokens.css. Variables go inline on a `display: contents` wrapper (SSR-safe) and
 * are mirrored onto the themed root so `--ss-page-bg` resolves there as well.
 *
 * Contrast follows Linear's own third theme input: 30 by default, 100 under the OS
 * `prefers-contrast: more` setting (Linear ships a 100-contrast theme for accessibility).
 */
export function Root({ children }: { children: ReactNode }) {
  const [contrast, setContrast] = useState(30);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-contrast: more)');
    const sync = () => setContrast(mq.matches ? 100 : 30);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  const vars = useMemo(() => neutralVars({ contrast }), [contrast]);
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const host = ref.current?.parentElement;
    if (!host) return;
    for (const [k, v] of Object.entries(vars)) host.style.setProperty(k, v);
    return () => {
      for (const k of Object.keys(vars)) host.style.removeProperty(k);
    };
  }, [vars]);
  return createElement('div', { ref, 'data-ln-root': '', style: { display: 'contents', ...vars } as CSSProperties }, children);
}
