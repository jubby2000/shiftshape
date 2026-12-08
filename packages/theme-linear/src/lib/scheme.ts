/**
 * Linear neutral palette generator.
 *
 * Linear's own engineering post ("How we redesigned the Linear UI (part II)", Mar 2024) says
 * their themes are generated in LCH from THREE inputs: a base color, an accent color and a
 * contrast value (default 30, accessibility themes use 100), instead of ~98 hand-set variables.
 * The formulas are not published, so this module reproduces the idea in OKLCH (a closer-to-LCH
 * perceptual space that CSS also supports) and calibrates it against values MEASURED from
 * linear.app's shipped CSS (static.linear.app/web/_next/static/css/*.css, Dec 2026):
 *
 *   dark  --color-bg-primary #08090a, level-1 #0f1011, level-2 #141516, level-3 #191a1b,
 *         panel #161718, border-primary #23252a, border-secondary #34343a, border-tertiary #3e3e44,
 *         text primary #f7f8f8, secondary #d0d6e0, tertiary #8a8f98, quaternary #62666d,
 *         alpha fills #ffffff08 / #ffffff12 / #ffffff26, alpha borders #ffffff14 / #ffffff1f / #ffffff26
 *   light bg #fff, level-1 #f8f8f8, level-2 #f4f4f4, level-3 #f0f0f0, border #e9e8ea / #e4e2e4 / #dcdbdd,
 *         text #282a30 / #3c4149 / #6f6e77 / #86848d
 *
 * Converted to OKLCH those give the lightness steps used below (MEASURED, see STEPS). What is
 * NOT measured, and is my reading of the post: how `contrast` stretches them (STRETCH, linear in
 * contrast/30) and that the neutral hue/chroma come from the base color.
 *
 * shortcut: contrast scaling is a plain linear stretch of lightness gaps, not Linear's real
 * (unpublished) function. Upgrade if a pixel-exact high-contrast theme is ever needed.
 */

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/* ------------------------------------------------------------ OKLab <-> sRGB */

const toLin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const fromLin = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

export interface Oklch {
  l: number;
  c: number;
  h: number;
}

export function hexToOklch(hex: string): Oklch | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = [...h].map((x) => x + x).join('');
  const r = toLin(parseInt(h.slice(0, 2), 16) / 255);
  const g = toLin(parseInt(h.slice(2, 4), 16) / 255);
  const b = toLin(parseInt(h.slice(4, 6), 16) / 255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const mm = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * mm - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * mm + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * mm - 0.808675766 * s;
  return { l: L, c: Math.hypot(A, B), h: (((Math.atan2(B, A) * 180) / Math.PI) % 360 + 360) % 360 };
}

/** sRGB bytes for an OKLCH color, reducing chroma until it fits the gamut. */
export function oklchToRgb(color: Oklch): [number, number, number] {
  let c = color.c;
  const test = (cc: number) => {
    const a = cc * Math.cos((color.h * Math.PI) / 180);
    const b = cc * Math.sin((color.h * Math.PI) / 180);
    const l_ = (color.l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m_ = (color.l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s_ = (color.l - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [
      4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
      -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
      -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
    ];
  };
  const fits = (v: number[]) => v.every((x) => x >= -0.0005 && x <= 1.0005);
  if (!fits(test(c))) {
    let lo = 0;
    let hi = c;
    for (let i = 0; i < 18; i++) {
      const mid = (lo + hi) / 2;
      if (fits(test(mid))) lo = mid;
      else hi = mid;
    }
    c = lo;
  }
  return test(c).map((v) => Math.round(clamp(fromLin(clamp(v, 0, 1)), 0, 1) * 255)) as [number, number, number];
}

const hex2 = (n: number) => n.toString(16).padStart(2, '0');
export const oklchHex = (l: number, c: number, h: number) => {
  const [r, g, b] = oklchToRgb({ l: clamp(l, 0, 1), c, h });
  return `#${hex2(r)}${hex2(g)}${hex2(b)}`;
};
/** `rgb(r g b / a)` for an OKLCH color with alpha, used for overlay fills and borders. */
const oklchAlpha = (l: number, c: number, h: number, a: number) => {
  const [r, g, b] = oklchToRgb({ l, c, h });
  return `rgb(${r} ${g} ${b} / ${+a.toFixed(3)})`;
};

/* ------------------------------------------------------------------ the scheme */

export interface SchemeInput {
  /** Dark base (Linear: #08090a). */
  baseDark?: string;
  /** Light base (Linear: #ffffff). */
  baseLight?: string;
  /** Linear's third input. 30 = default themes, 100 = the accessibility theme. */
  contrast?: number;
}

/** Measured lightness gaps from the page background to each level, at contrast 30 (OKLCH L). */
const STEPS = {
  // dark: bg-primary .139 -> level-1 .172 / level-2 .195 / level-3 .217 / panel(#161718) .205
  dark: { panel: 0.033, level2: 0.056, float: 0.078, sunken: -0.045 },
  // light: bg #fff -> level-1 #f8f8f8 .979 / level-2 .967 / level-3 .955. Panels stay white (the
  // app's content panel is white on a #f5f5f5 chrome); sunken wells use level-1.
  light: { panel: 0, level2: -0.033, float: 0, sunken: -0.021 },
} as const;

/** Measured text lightness (dark: #f7f8f8 #d0d6e0 #8a8f98 #62666d; light: #282a30 #3c4149 #6f6e77 #86848d). */
const TEXT = {
  dark: [0.978, 0.874, 0.649, 0.509],
  light: [0.285, 0.374, 0.542, 0.618],
} as const;
/** Measured neutral tint of text and borders: cool, very low chroma (OKLCH h 262, c .011-.015). */
const TINT = { dark: { c: 0.014, h: 262 }, light: { c: 0.011, h: 271 } } as const;

/** Alpha of the white (dark) or black (light) overlay used for fills and borders. Measured. */
const FILL_ALPHA = { dark: [0.03, 0.07, 0.15], light: [0.025, 0.05, 0.08] } as const;
const BORDER_ALPHA = { dark: [0.08, 0.12, 0.15], light: [0.09, 0.11, 0.14] } as const;

function build(mode: 'dark' | 'light', baseHex: string, contrast: number): Record<string, string> {
  const base = hexToOklch(baseHex) ?? { l: mode === 'dark' ? 0.139 : 1, c: 0, h: 262 };
  const k = clamp(contrast / 30, 0.4, 3.4);
  const steps = STEPS[mode];
  // Neutral hue and chroma follow the base color (Linear keeps chrome out of the neutrals).
  const hue = base.c > 0.004 ? base.h : TINT[mode].h;
  const surf = (offset: number) => oklchHex(base.l + offset * Math.min(k, 2.2), Math.min(base.c, 0.012), hue);
  const toward = mode === 'dark' ? 1 : 0;
  const text = TEXT[mode].map((l, i) => {
    // Higher contrast pulls text toward the extreme, lower contrast pushes it toward the page.
    const adj = k >= 1 ? l + (toward - l) * Math.min(1, (k - 1) * 0.35) : l + (base.l - l) * (1 - k) * 0.35 * (i + 1) * 0.5;
    return oklchHex(adj, TINT[mode].c, TINT[mode].h);
  });
  const ov = mode === 'dark' ? { l: 1, c: 0, h: 0 } : { l: 0, c: 0, h: 0 };
  const overlay = (a: number) => oklchAlpha(ov.l, ov.c, ov.h, clamp(a * k, 0, 0.6));
  const out: Record<string, string> = {
    bg: surf(0),
    panel: surf(steps.panel),
    raised: surf(steps.level2),
    float: surf(steps.float),
    sunken: surf(steps.sunken),
    fg: text[0],
    'fg-2': text[1],
    'fg-3': text[2],
    'fg-4': text[3],
    'fill-1': overlay(FILL_ALPHA[mode][0]),
    'fill-2': overlay(FILL_ALPHA[mode][1]),
    'fill-3': overlay(FILL_ALPHA[mode][2]),
    'border-1': overlay(BORDER_ALPHA[mode][0]),
    'border-2': overlay(BORDER_ALPHA[mode][1]),
    'border-3': overlay(BORDER_ALPHA[mode][2]),
    scrim: mode === 'dark' ? 'rgb(0 0 0 / 0.7)' : 'rgb(0 0 0 / 0.35)',
  };
  return out;
}

/**
 * Every `--ln-*` neutral as `light-dark(light, dark)`, plus nothing for the accent: accent roles
 * are derived in CSS (relative color syntax) from `--ss-accent`, so any CSS color works.
 */
export function neutralVars({ baseDark = '#08090a', baseLight = '#ffffff', contrast = 30 }: SchemeInput = {}): Record<string, string> {
  const d = build('dark', baseDark, contrast);
  const l = build('light', baseLight, contrast);
  const out: Record<string, string> = {};
  for (const key of Object.keys(d)) out[`--ln-${key}`] = `light-dark(${l[key]}, ${d[key]})`;
  return out;
}
