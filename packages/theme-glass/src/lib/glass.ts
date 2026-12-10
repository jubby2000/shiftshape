'use client';
/**
 * glass.ts: make any surface "Apple glass", in either glass mode.
 *
 * USAGE (for group authors)
 *   const g = useGlass({ material: 'regular', radius: 20 });
 *   <div ref={g.ref} className={`my-card ${g.className}`} style={g.style}>...</div>
 *
 *   - radius: px, or 'capsule' (fully round; follows the measured height).
 *   - material: 'ultraThin' | 'thin' | 'regular' | 'thick' | 'chrome'. Used by
 *     the frosted mode (iOS 7-18 materials). Liquid mode ignores it.
 *   - tint: any CSS color laid over the glass (e.g. accent for prominent
 *     buttons). Optional.
 *   - size: pass a fixed {w,h} for elements that animate their size (switch
 *     thumb) so the refraction filter is built once instead of per frame.
 *
 * What it does
 *   - className `gl-glass gl-m-<material>` is styled in tokens.css:
 *     * data-ss-glass='frosted' (default): backdrop blur + saturate(180%),
 *       material tint, 0.5px hairline and a 0.5px top highlight.
 *     * data-ss-glass='liquid': very light tint, specular rim (CSS), soft
 *       shadow, and in Chromium a real refraction: `backdrop-filter:
 *       url(#filter)` where the filter is an feDisplacementMap built from a
 *       generated map for this exact size and radius (lib/displacement.ts,
 *       defs rendered by the theme Root). The hook measures the element with a
 *       ResizeObserver (4px buckets) and sets `--gl-refract: url(#id)`.
 *     * Anywhere else (Safari, Firefox, no Root) liquid falls back to a
 *       frosted look; no JS check is needed in component code.
 *   - radius is the QUOTED (visual) radius. CSS scales it by --gl-k (1.528 where corner-shape
 *     exists, tokens.css) so the squircle matches Apple's continuous corner; the refraction map
 *     keeps the quoted radius (it models the visual corner).
 *   - style sets `--gl-r` (the radius) which the CSS also uses for the rim.
 *   - Plain CSS alternative, when the radius is static and refraction is not
 *     needed: just add the classes `gl-glass gl-m-regular` and set `--gl-r`.
 *
 * Limits: filters are keyed by size, so an element that resizes continuously
 * registers one filter per 4px bucket (they are tiny, but keep `size` fixed
 * for animated elements). Filters are never unregistered during a session.
 * Refraction is Chromium-only because other engines ignore SVG filters in
 * backdrop-filter.
 */
import { createContext, useContext, useEffect, useState, type CSSProperties } from 'react';
import { useThemeOptions } from '@shiftshape/core';
import type { DisplacementSpec } from './displacement';

export type GlassMaterial = 'ultraThin' | 'thin' | 'regular' | 'thick' | 'chrome';

export interface GlassContextValue {
  /** Registers a refraction filter for a size and returns its element id. */
  register: (spec: DisplacementSpec) => string;
}
export const GlassContext = createContext<GlassContextValue | null>(null);

export const specId = (s: DisplacementSpec) => `gl-rf-${s.w}x${s.h}-r${s.r}-b${s.bezel}`;

export interface GlassOptions {
  material?: GlassMaterial;
  radius?: number | 'capsule';
  tint?: string;
  size?: { w: number; h: number };
  /** Rim width that refracts, in px. Default: 40% of the short side, max 22. */
  bezel?: number;
}

export interface GlassProps {
  ref: (el: HTMLElement | null) => void;
  className: string;
  style: CSSProperties;
}

const matClass: Record<GlassMaterial, string> = {
  ultraThin: 'gl-m-ultrathin',
  thin: 'gl-m-thin',
  regular: 'gl-m-regular',
  thick: 'gl-m-thick',
  chrome: 'gl-m-chrome',
};

const q = (n: number) => Math.max(4, Math.round(n / 4) * 4);

export function useGlass({ material = 'regular', radius = 16, tint, size, bezel }: GlassOptions = {}): GlassProps {
  const { glass } = useThemeOptions();
  const ctx = useContext(GlassContext);
  const [el, setEl] = useState<HTMLElement | null>(null);
  const [measured, setMeasured] = useState<{ w: number; h: number } | null>(null);
  const live = glass === 'liquid' && !!ctx;

  useEffect(() => {
    if (!live || !el || size) return;
    const ro = new ResizeObserver(([e]) => {
      const b = e.borderBoxSize?.[0];
      const w = b ? b.inlineSize : e.contentRect.width;
      const h = b ? b.blockSize : e.contentRect.height;
      if (w && h) setMeasured({ w: q(w), h: q(h) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [live, el, size]);

  const dims = size ? { w: q(size.w), h: q(size.h) } : measured;
  const r = radius === 'capsule' ? (dims ? Math.min(dims.w, dims.h) / 2 : 999) : radius;
  let spec: DisplacementSpec | undefined;
  if (live && dims) {
    const short = Math.min(dims.w, dims.h);
    spec = { w: dims.w, h: dims.h, r: Math.min(r, short / 2), bezel: bezel ?? Math.min(22, Math.round(short * 0.4)) };
  }
  const id = spec ? specId(spec) : undefined;
  const register = ctx?.register;
  useEffect(() => {
    if (spec && register) register(spec);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, register]);

  const style: Record<string, string | number> = { '--gl-r': r === 999 ? '999px' : `${r}px` };
  if (tint) style['--gl-glass-tint'] = tint;
  if (id) style['--gl-refract'] = `url(#${id})`;
  return { ref: setEl, className: `gl-glass ${matClass[material]}`, style: style as CSSProperties };
}
