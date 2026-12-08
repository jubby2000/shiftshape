'use client';
/**
 * PopoverShape: one continuous silhouette (rounded body + arrow) for the Apple popover.
 *
 * Children of the RAC Popover (which stays the body box; RAC keeps positioning and collision):
 *   .glass-popover__shape            absolute, inset 0, pointer-events none
 *     svg.glass-popover__shadow      same path, blurred, masked so it never darkens the glass
 *     div.glass-popover__surface     ONE element: backdrop-filter + background, clip-path: path()
 *     svg.glass-popover__outline     same path stroked as the hairline, one line around everything
 *   OverlayArrow (invisible, only measured: RAC computes where the arrow sits on the edge)
 *
 * Measuring uses offset sizes and the arrow wrapper's rect divided by the popover's current scale,
 * so it stays correct while the entry animation scales the popover.
 *
 * Limit: clip-path: path() needs Chromium 88+, Safari 13.1+, Firefox 71+. Elsewhere the surface is a
 * plain rectangle (still one surface, no seam), the SVG outline still draws the right silhouette.
 */
import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { OverlayArrow } from 'react-aria-components';
import { cx } from './overlays-common';

type Side = 'top' | 'bottom' | 'left' | 'right';
const HB = 11; // arrow half base
const AH = 10; // arrow height beyond the body edge
const F = 5; // concave fillet length at the joint
const TIP = 2.6; // tip rounding length
export const ARROW_H = AH;

interface Geo {
  w: number;
  h: number;
  side: Side | null; // edge that carries the arrow
  at: number; // arrow centre along that edge
}

const n = (v: number) => +v.toFixed(2);

/** Path in a frame where the arrow sits on the top edge; (x, y) maps to the real side after. */
function build(geo: Geo, r: number): { d: string; ox: number; oy: number; sw: number; sh: number; tip: [number, number] } {
  const { side } = geo;
  const vertical = side === 'left' || side === 'right';
  const cw = vertical ? geo.h : geo.w; // canonical width (edge that holds the arrow)
  const ch = vertical ? geo.w : geo.h;
  const rr = Math.min(r, cw / 2.5, ch / 2.5);
  const k = 1.25 * rr;
  const hk = 0.9 * rr;
  // Short bodies: shrink the joint fillet, then the corner run on the arrow edge, so the arrow always fits.
  const f = side ? Math.max(2, Math.min(F, cw / 2 - HB - k)) : F;
  const ka = side ? Math.max(3, Math.min(k, cw / 2 - HB - f)) : k;
  const hka = (ka / k) * hk;
  const pts = (m: (x: number, y: number) => [number, number]) => {
    const P = (x: number, y: number) => {
      const [a, b] = m(x, y);
      return `${n(a)} ${n(b)}`;
    };
    let d = `M${P(ka, 0)}`;
    if (side) {
      const cx = Math.min(Math.max(geo.at, ka + HB + f), cw - ka - HB - f);
      const L = Math.hypot(HB, AH);
      const ux = HB / L;
      const uy = AH / L;
      d += `L${P(cx - HB - f, 0)}Q${P(cx - HB, 0)} ${P(cx - HB + ux * f, -uy * f)}`;
      d += `L${P(cx - ux * TIP, -AH + uy * TIP)}Q${P(cx, -AH)} ${P(cx + ux * TIP, -AH + uy * TIP)}`;
      d += `L${P(cx + HB - ux * f, -uy * f)}Q${P(cx + HB, 0)} ${P(cx + HB + f, 0)}`;
    }
    d += `L${P(cw - ka, 0)}C${P(cw - ka + hka, 0)} ${P(cw, k - hk)} ${P(cw, k)}`;
    d += `L${P(cw, ch - k)}C${P(cw, ch - k + hk)} ${P(cw - k + hk, ch)} ${P(cw - k, ch)}`;
    d += `L${P(k, ch)}C${P(k - hk, ch)} ${P(0, ch - k + hk)} ${P(0, ch - k)}`;
    d += `L${P(0, k)}C${P(0, k - hk)} ${P(ka - hka, 0)} ${P(ka, 0)}Z`;
    return d;
  };
  const A = side ? AH + 2 : 0; // room for the arrow beyond the body (+2 for the stroke)
  const ox = side === 'left' ? A : 0;
  const oy = side === 'top' ? A : 0;
  const sw = geo.w + (vertical ? A : 0);
  const sh = geo.h + (!vertical && side ? A : 0);
  const map = (x: number, y: number): [number, number] => {
    switch (side) {
      case 'bottom': return [x, geo.h - y];
      case 'left': return [y + ox, x];
      case 'right': return [geo.w - y, x];
      default: return [x + ox, y + oy];
    }
  };
  const tipAt = side ? map(Math.min(Math.max(geo.at, ka + HB + f), cw - ka - HB - f), -AH) : [0, 0];
  return { d: pts(map), ox, oy, sw, sh, tip: tipAt as [number, number] };
}

const OPPOSITE: Record<string, Side> = { bottom: 'top', top: 'bottom', right: 'left', left: 'right' };

export function PopoverShape({
  arrow,
  radius,
  surfaceRef,
  surfaceClass,
  surfaceStyle,
  children,
}: {
  arrow: boolean;
  radius: number;
  surfaceRef: (el: HTMLElement | null) => void;
  surfaceClass: string;
  surfaceStyle: CSSProperties;
  children?: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<Geo | null>(null);
  const uid = useId().replace(/:/g, '');

  useLayoutEffect(() => {
    const shape = root.current;
    const pop = shape?.parentElement;
    if (!shape || !pop) return;
    const wrap = pop.querySelector<HTMLElement>('.glass-popover__arrow-wrap');
    const measure = () => {
      const w = pop.offsetWidth;
      const h = pop.offsetHeight;
      if (!w || !h) return;
      const placement = pop.getAttribute('data-placement') ?? '';
      const side = arrow && wrap ? OPPOSITE[placement] ?? null : null;
      let at = 0;
      if (side && wrap) {
        const pr = pop.getBoundingClientRect();
        const wr = wrap.getBoundingClientRect();
        const sc = pr.width / w || 1;
        at = side === 'top' || side === 'bottom' ? (wr.left + wr.width / 2 - pr.left) / sc : (wr.top + wr.height / 2 - pr.top) / sc;
      }
      at = Math.round(at * 4) / 4;
      setGeo((g) => (g && g.w === w && g.h === h && g.side === side && g.at === at ? g : { w, h, side, at }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(pop);
    const mo = new MutationObserver(measure);
    mo.observe(pop, { attributes: true, attributeFilter: ['data-placement'] });
    if (wrap) mo.observe(wrap, { attributes: true, attributeFilter: ['style', 'data-placement'] });
    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  }, [arrow]);

  const shape = geo ? build(geo, radius) : null;
  // Entry/exit scale from the arrow tip (popover coordinates), or RAC's anchor when there is no arrow.
  useLayoutEffect(() => {
    const pop = root.current?.parentElement;
    if (!pop || !geo || !shape) return;
    if (!geo.side) return void pop.style.removeProperty('--gl-tip');
    const [tx, ty] = shape.tip;
    pop.style.setProperty('--gl-tip', `${n(tx - shape.ox)}px ${n(ty - shape.oy)}px`);
  }, [geo, shape?.d]); // eslint-disable-line react-hooks/exhaustive-deps

  const pad = 48; // shadow bleed
  const inset: CSSProperties = shape
    ? { left: -shape.ox, top: -shape.oy, width: shape.sw, height: shape.sh }
    : {};
  return (
    <>
      <div ref={root} className="glass-popover__shape" aria-hidden>
        {shape && (
          <>
            <svg className="glass-popover__shadow" style={inset} width={shape.sw} height={shape.sh}>
              <defs>
                <mask id={`${uid}m`} maskUnits="userSpaceOnUse" x={-pad} y={-pad} width={shape.sw + pad * 2} height={shape.sh + pad * 2}>
                  <rect x={-pad} y={-pad} width={shape.sw + pad * 2} height={shape.sh + pad * 2} fill="#fff" />
                  <path d={shape.d} fill="#000" />
                </mask>
              </defs>
              <g mask={`url(#${uid}m)`}>
                <path d={shape.d} className="glass-popover__shadow-far" transform="translate(0 8)" />
                <path d={shape.d} className="glass-popover__shadow-near" transform="translate(0 1)" />
              </g>
            </svg>
            <div
              ref={surfaceRef}
              className={cx(surfaceClass, 'glass-popover__surface')}
              style={{ ...surfaceStyle, ...inset, clipPath: `path('${shape.d}')` }}
            />
            <svg className="glass-popover__outline" style={inset} width={shape.sw} height={shape.sh}>
              <path d={shape.d} />
            </svg>
          </>
        )}
        {arrow && <OverlayArrow className="glass-popover__arrow-wrap" />}
      </div>
      {children}
    </>
  );
}
