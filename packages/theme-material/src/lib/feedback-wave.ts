/**
 * Geometry for the M3 Expressive wavy progress indicators.
 * Source numbers: Compose tokens/LinearProgressIndicatorTokens.kt (wave amplitude 3dp, wavelength 40dp
 * determinate / 20dp indeterminate, thickness 4dp, wavy height 10dp = 2 * amplitude + thickness) and
 * CircularProgressIndicatorTokens.kt (amplitude 1.6dp, wavelength 15dp, thickness 4dp, size 40 / wavy 48,
 * track-active space 4dp).
 */

const r2 = (n: number) => Math.round(n * 100) / 100;

/**
 * CSS `url(...)` of an SVG tile holding exactly one sine wavelength as a stroked path. Used as a repeating
 * `mask-image`, so the wave is drawn by the browser at any width (and can be scrolled with mask-position).
 * Butt-capped vertical cuts at the tile edge join seamlessly because the sine is periodic.
 */
export function waveMask(wavelength: number, amplitude: number, thickness: number): string {
  const h = amplitude * 2 + thickness;
  const mid = h / 2;
  const steps = 24;
  const pts: string[] = [];
  // Extend one step past each edge so the stroke has no end cap inside the tile.
  for (let i = -1; i <= steps + 1; i++) {
    const x = (i / steps) * wavelength;
    const y = mid - amplitude * Math.sin((i / steps) * Math.PI * 2);
    pts.push(`${i === -1 ? 'M' : 'L'}${r2(x)} ${r2(y)}`);
  }
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='${wavelength}' height='${h}' viewBox='0 0 ${wavelength} ${h}'>` +
    `<path d='${pts.join('')}' fill='none' stroke='black' stroke-width='${thickness}' stroke-linejoin='round'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

const point = (cx: number, cy: number, r: number, a: number) => `${r2(cx + r * Math.cos(a))} ${r2(cy + r * Math.sin(a))}`;

/** A flat circular arc from angle a0 to a1 (radians, 0 = 3 o'clock, clockwise), as an SVG path. */
export function arcPath(cx: number, cy: number, r: number, a0: number, a1: number): string {
  const sweep = a1 - a0;
  if (sweep <= 0) return '';
  if (sweep >= Math.PI * 2 - 1e-4) {
    // A full circle needs two arcs; a single arc with identical endpoints draws nothing.
    return `M${point(cx, cy, r, a0)}A${r} ${r} 0 1 1 ${point(cx, cy, r, a0 + Math.PI)}A${r} ${r} 0 1 1 ${point(cx, cy, r, a0)}`;
  }
  return `M${point(cx, cy, r, a0)}A${r} ${r} 0 ${sweep > Math.PI ? 1 : 0} 1 ${point(cx, cy, r, a1)}`;
}

/**
 * A wavy circular arc: the radius oscillates by `amplitude` with `waves` periods around the full circle,
 * so the wave pattern is the same wherever the arc starts. Sampled as a polyline (about 3 degrees a step).
 */
export function wavyArcPath(cx: number, cy: number, r: number, amplitude: number, waves: number, a0: number, a1: number): string {
  const sweep = a1 - a0;
  if (sweep <= 0) return '';
  const n = Math.max(8, Math.ceil((sweep / (Math.PI * 2)) * 120));
  let d = '';
  for (let i = 0; i <= n; i++) {
    const a = a0 + (sweep * i) / n;
    d += `${i === 0 ? 'M' : 'L'}${point(cx, cy, r + amplitude * Math.sin(waves * a), a)}`;
  }
  return d;
}
