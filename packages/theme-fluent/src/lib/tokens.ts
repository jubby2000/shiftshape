import { getBrandTokensFromPalette, type BrandRamp } from './brand-ramp';
import { toHex } from './color';
import { aliasColors, brandWeb, paletteColors, type TokenPair } from './tokens-data';

/** The Fluent web default brand key color (brandWeb[80], the theme designer's initial key color). */
export const FLUENT_DEFAULT_KEY = '#0f6cbd';

export const brandSteps = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160] as const;

/**
 * The 16-step brand ramp (10..160) for an accent.
 * The default accent returns Fluent's hand-tuned brandWeb exactly (what the theme designer shows on
 * load). Any other accent goes through the theme designer's generator with its default sliders
 * (hueTorsion 0, vibrancy 0 => darkCp = lightCp = 0). The key color lands near step 90 in
 * generated ramps, as it does in the designer.
 */
export function brandRamp(accent: string): BrandRamp {
  const hex = toHex(accent, FLUENT_DEFAULT_KEY);
  if (hex === FLUENT_DEFAULT_KEY) return brandWeb as BrandRamp;
  return getBrandTokensFromPalette(hex, { darkCp: 0, lightCp: 0, hueTorsion: 0 });
}

function resolve(v: string, r: BrandRamp): string {
  return /^b\d+$/.test(v) ? r[Number(v.slice(1)) as keyof BrandRamp] : v;
}

function pair([l, d]: TokenPair, r: BrandRamp): string {
  const a = resolve(l, r);
  const b = resolve(d, r);
  return a === b ? a : `light-dark(${a}, ${b})`;
}

/**
 * Every Fluent alias color as a CSS custom property, named exactly like the Fluent UI v9 design
 * variable (`--colorNeutralForeground1`, `--colorBrandBackgroundHover`, `--colorStatusDangerBackground3`...),
 * each as `light-dark(light, dark)`, plus the raw ramp as `--fl-brand-10..160`.
 */
export function colorVars(accent: string): Record<string, string> {
  const r = brandRamp(accent);
  const vars: Record<string, string> = {};
  for (const n of brandSteps) vars[`--fl-brand-${n}`] = r[n];
  for (const [k, v] of Object.entries(aliasColors)) vars[`--${k}`] = pair(v, r);
  for (const [k, v] of Object.entries(paletteColors)) vars[`--${k}`] = pair(v, r);
  // Page canvas: Background3 (#f5f5f5 / #141414), the layer Fluent apps put cards (Background1) on.
  vars['--ss-page-bg'] = 'var(--colorNeutralBackground3)';
  vars['--ss-page-fg'] = 'var(--colorNeutralForeground1)';
  return vars;
}
