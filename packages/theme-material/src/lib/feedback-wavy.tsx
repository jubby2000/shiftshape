'use client';
import { useEffect, useRef } from 'react';

/**
 * Wavy progress indicators, ported from Compose Material3 Expressive
 * (androidx/compose/material3: WavyProgressIndicator.kt, ProgressIndicator.kt, tokens/{Linear,Circular}ProgressIndicatorTokens.kt).
 * Paths are rebuilt every animation frame and written straight to the SVG (no React renders), so the wave travels,
 * the caps follow the wave and the ends are clipped by real round stroke caps.
 *
 * Numbers (all dp = px here):
 *   linear   stroke 4, amplitude 3, wavelength 40 (determinate) / 20 (indeterminate), container height 10 (4 + 2*3),
 *            track gap 4 (Space50), stop 4, stop offset (10-4)/2 = 3, wave speed = 1 wavelength per second
 *   circular stroke 4, amplitude 1.6, wavelength 15, track gap 4, wave speed = 1 wavelength per second
 *   amplitude(progress) = 0 when progress <= 0.1 or >= 0.95, else 1 (WavyProgressIndicatorDefaults.indicatorAmplitude),
 *            changes are tweened 500 ms (DurationLong2): standard easing up, emphasized-accelerate down
 *   progress changes tween 500 ms linear (ProgressAnimationSpec)
 *   linear indeterminate: 1750 ms cycle, head/tail of two lines, easing emphasized-accelerate (0.3,0,0.8,0.15):
 *            line 1 head 0..1000, tail 250..1250; line 2 head 650..1500, tail 900..1750
 *   circular indeterminate: 6000 ms cycle, global rotation 1080 deg linear, extra rotation of 90 deg per 1500 ms
 *            (300 ms emphasized-decelerate (0.05,0.7,0.1,1)), sweep 0.1 -> 0.87 (standard (0.2,0,0,1)) at 3000 ms, back to 0.1 at 6000 ms
 * shortcut: cubic-bezier easing solved by bisection; paths are polylines sampled about every 1.5 px.
 */

const TAU = Math.PI * 2;
const bezier = (x1: number, y1: number, x2: number, y2: number) => (x: number) => {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const t = (lo + hi) / 2;
    const bx = 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
    if (bx < x) lo = t;
    else hi = t;
  }
  const t = (lo + hi) / 2;
  return 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
};
const STANDARD = bezier(0.2, 0, 0, 1);
const ACCELERATE = bezier(0.3, 0, 0.8, 0.15);
const DECELERATE = bezier(0.05, 0.7, 0.1, 1);
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const f = (n: number) => Math.round(n * 100) / 100;

/** Progress and amplitude tweens shared by both indicators. */
class Tween {
  private from: number;
  private to: number;
  private at = 0;
  constructor(v: number, private dur: number, private ease: (x: number) => number) {
    this.from = this.to = v;
  }
  value(now: number, target: number, ease?: (x: number) => number): number {
    const cur = this.peek(now);
    if (target !== this.to) {
      this.from = cur;
      this.to = target;
      this.at = now;
      if (ease) this.ease = ease;
    }
    return this.peek(now);
  }
  private peek(now: number) {
    const k = clamp01((now - this.at) / this.dur);
    return this.from + (this.to - this.from) * this.ease(k);
  }
}
const ampTarget = (p: number) => (p <= 0.1 || p >= 0.95 ? 0 : 1);

/** Runs `draw(ms)` every frame (once when the user prefers reduced motion). */
function useFrames(draw: (ms: number, w: number) => void, svgRef: React.RefObject<SVGSVGElement | null>, deps: unknown[]) {
  const drawRef = useRef(draw);
  drawRef.current = draw;
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t0 = performance.now();
    let raf = 0;
    const width = () => svg.clientWidth || svg.getBoundingClientRect().width;
    const frame = () => {
      drawRef.current(reduce ? 800 : performance.now() - t0, width());
      if (!reduce) raf = requestAnimationFrame(frame);
    };
    frame();
    let ro: ResizeObserver | undefined;
    if (reduce && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => drawRef.current(800, width()));
      ro.observe(svg);
    }
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/* ------------------------------------------------------------------ linear */

const L = { stroke: 4, amp: 3, waveDet: 40, waveInd: 20, height: 10, gap: 4, stop: 4, cap: 2, cycle: 1750 };
const MID = L.height / 2;

/** Polyline of a sine wave from x0 to x1 (path ends, i.e. cap centres). */
function wave(x0: number, x1: number, amp: number, wavelength: number, shift: number): string {
  const y = (x: number) => MID - amp * Math.sin((TAU * (x - shift)) / wavelength);
  if (x1 - x0 < 0.01) return `M${f(x0)} ${f(y(x0))}h0.01`;
  const n = Math.max(1, Math.ceil((x1 - x0) / 1.5));
  let d = '';
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    d += `${i ? 'L' : 'M'}${f(x)} ${f(y(x))}`;
  }
  return d;
}
const flat = (x0: number, x1: number) => `M${f(x0)} ${MID}L${f(Math.max(x1, x0 + 0.01))} ${MID}`;
/** Visible interval [a, b] drawn with round caps: the path is inset by the cap radius (a dot when shorter than a stroke). */
const capped = (a: number, b: number, draw: (x0: number, x1: number) => string) =>
  b - a >= L.stroke ? draw(a + L.cap, b - L.cap) : draw((a + b) / 2, (a + b) / 2);

export function WavyLinear({ value, indeterminate }: { value: number; indeterminate: boolean }) {
  const svg = useRef<SVGSVGElement>(null);
  const active = [useRef<SVGPathElement>(null), useRef<SVGPathElement>(null)];
  const track = [useRef<SVGPathElement>(null), useRef<SVGPathElement>(null), useRef<SVGPathElement>(null)];
  const stop = useRef<SVGCircleElement>(null);
  const tweens = useRef({ p: new Tween(value, 500, (x) => x), amp: new Tween(ampTarget(value), 500, STANDARD) });
  const valueRef = useRef(value);
  valueRef.current = value;

  useFrames(
    (ms, W) => {
      const set = (ref: React.RefObject<SVGPathElement | null>, d: string) => ref.current?.setAttribute('d', d);
      if (W <= 0) return;
      if (indeterminate) {
        const seg = (delay: number, dur: number) => ACCELERATE(clamp01(((ms % L.cycle) - delay) / dur));
        const lines = [
          [seg(250, 1000) * W, seg(0, 1000) * W],
          [seg(900, 850) * W, seg(650, 850) * W],
        ].filter(([a, b]) => b - a >= 0.5);
        const shift = (L.waveInd * ms) / 1000;
        active.forEach((r, i) => set(r, lines[i] ? capped(lines[i][0], lines[i][1], (a, b) => wave(a, b, L.amp, L.waveInd, shift)) : ''));
        // Track = [0, W] minus every active line widened by the gap.
        const holes = lines.map(([a, b]) => [a - L.gap, b + L.gap]).sort((x, y) => x[0] - y[0]);
        const pieces: number[][] = [];
        let x = 0;
        for (const [a, b] of holes) {
          if (a > x) pieces.push([x, a]);
          x = Math.max(x, b);
        }
        if (x < W) pieces.push([x, W]);
        const shown = pieces.filter(([a, b]) => b - a >= L.stroke);
        track.forEach((r, i) => set(r, shown[i] ? flat(shown[i][0] + L.cap, shown[i][1] - L.cap) : ''));
        stop.current?.setAttribute('r', '0');
        return;
      }
      const p = clamp01(tweens.current.p.value(ms, clamp01(valueRef.current)));
      const t = ampTarget(p);
      const amp = tweens.current.amp.value(ms, ampTarget(clamp01(valueRef.current)), t ? STANDARD : ACCELERATE);
      const end = p * W;
      const shift = (L.waveDet * ms) / 1000;
      set(active[0], p > 0 ? capped(0, end, (a, b) => wave(a, b, L.amp * amp, L.waveDet, shift)) : '');
      set(active[1], '');
      const t0 = p > 0 ? end + L.gap : 0;
      set(track[0], p < 1 && W - t0 >= L.stroke ? flat(t0 + L.cap, W - L.cap) : '');
      set(track[1], '');
      set(track[2], '');
      // Stop indicator: size 4, offset (height - stop) / 2 = 3 from the end (ProgressIndicator.kt drawStopIndicator).
      const s = stop.current;
      if (s) {
        s.setAttribute('r', String(L.stop / 2));
        s.setAttribute('cx', String(f(W - L.stop / 2 - (L.height - L.stop) / 2)));
      }
    },
    svg,
    [indeterminate],
  );

  return (
    <svg ref={svg} className="material-progress__wavy" height={L.height} aria-hidden>
      {track.map((r, i) => <path key={`t${i}`} ref={r} className="material-progress__wavy-track" fill="none" strokeWidth={L.stroke} strokeLinecap="round" />)}
      {active.map((r, i) => <path key={`a${i}`} ref={r} className="material-progress__wavy-active" fill="none" strokeWidth={L.stroke} strokeLinecap="round" strokeLinejoin="round" />)}
      <circle ref={stop} className="material-progress__wavy-stop" cy={MID} r={0} />
    </svg>
  );
}

/* ---------------------------------------------------------------- circular */

const C = { stroke: 4, amp: 1.6, wavelength: 15, gap: 4, cap: 2 };

/** Extra rotation keyframes (degrees) of the indeterminate circle, ProgressIndicator.kt circularIndeterminateRotationAnimationSpec. */
function extraRotation(tm: number): number {
  const step = Math.floor(tm / 1500);
  if (step >= 4) return 360;
  const k = (tm - step * 1500) / 300;
  const e = step === 0 ? DECELERATE(clamp01(k)) : clamp01(k);
  return 90 * step + 90 * e;
}

export function WavyCircle({ size, value, indeterminate }: { size: number; value: number; indeterminate: boolean }) {
  const svg = useRef<SVGSVGElement>(null);
  const g = useRef<SVGGElement>(null);
  const active = useRef<SVGPathElement>(null);
  const track = useRef<SVGPathElement>(null);
  const tweens = useRef({ p: new Tween(value, 500, (x) => x), amp: new Tween(ampTarget(value), 500, STANDARD) });
  const valueRef = useRef(value);
  valueRef.current = value;

  const c = size / 2;
  const rr = (size - C.stroke) / 2 - C.amp; // mean radius: the crest touches the container edge
  const waves = Math.max(3, Math.round((TAU * rr) / C.wavelength));
  const gapA = C.gap / rr;
  const capA = C.cap / rr;

  /** Local angle 0 = 12 o'clock; the group is rotated, so the wave rotates with the arc like the Compose canvas. */
  const pt = (a: number, r: number) => `${f(c + r * Math.sin(a))} ${f(c - r * Math.cos(a))}`;
  const wavy = (a0: number, a1: number, amp: number, phase: number) => {
    if (a1 <= a0) return `M${pt(a0, rr)}h0.01`;
    const n = Math.max(6, Math.ceil(((a1 - a0) * rr) / 1.5));
    let d = '';
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      d += `${i ? 'L' : 'M'}${pt(a, rr + amp * Math.sin(waves * a - phase))}`;
    }
    return d;
  };
  const arc = (a0: number, a1: number) => {
    if (a1 - a0 < 0.001) return '';
    if (a1 - a0 >= TAU - 1e-3) return `M${pt(0, rr)}A${rr} ${rr} 0 1 1 ${pt(Math.PI, rr)}A${rr} ${rr} 0 1 1 ${pt(0, rr)}`;
    return `M${pt(a0, rr)}A${rr} ${rr} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${pt(a1, rr)}`;
  };
  const capped = (a0: number, a1: number, draw: (x: number, y: number) => string) =>
    a1 - a0 >= 2 * capA ? draw(a0 + capA, a1 - capA) : draw((a0 + a1) / 2, (a0 + a1) / 2);

  useFrames(
    (ms) => {
      const phase = TAU * (ms / 1000); // one wavelength per second
      if (indeterminate) {
        const tm = ms % 6000;
        const prog = tm < 3000 ? 0.1 + 0.77 * STANDARD(tm / 3000) : 0.87 - 0.77 * ((tm - 3000) / 3000);
        const rot = (tm / 6000) * 1080 + extraRotation(tm);
        g.current?.setAttribute('transform', `rotate(${f(rot)} ${c} ${c})`);
        const sweep = prog * TAU;
        active.current?.setAttribute('d', capped(0, sweep, (a, b) => wavy(a, b, C.amp, phase)));
        const t0 = sweep + gapA;
        const t1 = TAU - gapA;
        track.current?.setAttribute('d', t1 - t0 >= 2 * capA ? arc(t0 + capA, t1 - capA) : '');
        return;
      }
      const p = clamp01(tweens.current.p.value(ms, clamp01(valueRef.current)));
      const amp = tweens.current.amp.value(ms, ampTarget(clamp01(valueRef.current)), ampTarget(p) ? STANDARD : ACCELERATE);
      const full = p >= 0.995;
      const end = full ? TAU : Math.min(p * TAU, TAU - gapA);
      active.current?.setAttribute('d', p <= 0 ? '' : full ? wavy(0, TAU, C.amp * amp, phase) : capped(0, end, (a, b) => wavy(a, b, C.amp * amp, phase)));
      const t0 = p > 0 ? end + gapA : 0;
      const t1 = p > 0 ? TAU - gapA : TAU;
      track.current?.setAttribute('d', !full && t1 - t0 >= 2 * capA ? arc(t0 + capA, t1 - capA) : '');
    },
    svg,
    [indeterminate, size],
  );

  return (
    <svg ref={svg} width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
      <g ref={g}>
        <path ref={track} className="material-progress-circle__track" fill="none" strokeWidth={C.stroke} strokeLinecap="round" />
        <path ref={active} className="material-progress-circle__active" fill="none" strokeWidth={C.stroke} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}
