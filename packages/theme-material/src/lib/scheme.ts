import {
  Hct,
  MaterialDynamicColors,
  SchemeTonalSpot,
  TonalPalette,
  argbFromHex,
  hexFromArgb,
  type DynamicColor,
} from '@material/material-color-utilities';

/**
 * Builds every `--md-sys-color-*` role from a seed, light AND dark, as `light-dark(a, b)`.
 * Source: @material/material-color-utilities MaterialDynamicColors + SchemeTonalSpot
 * (the default scheme of M3 dynamic color). Role list follows m3.material.io/styles/color/roles.
 * Success/warning are extended (custom) colors, tones per the M3 "custom color" recipe
 * (light 40/100/90/10, dark 80/20/30/90), exposed as --md-ext-color-*.
 *
 * shortcut: accent must be a hex string (#rgb, #rrggbb); anything else falls back to the default seed.
 */

const ROLES: [string, string][] = [
  ['primary', 'primary'], ['on-primary', 'onPrimary'], ['primary-container', 'primaryContainer'], ['on-primary-container', 'onPrimaryContainer'],
  ['secondary', 'secondary'], ['on-secondary', 'onSecondary'], ['secondary-container', 'secondaryContainer'], ['on-secondary-container', 'onSecondaryContainer'],
  ['tertiary', 'tertiary'], ['on-tertiary', 'onTertiary'], ['tertiary-container', 'tertiaryContainer'], ['on-tertiary-container', 'onTertiaryContainer'],
  ['error', 'error'], ['on-error', 'onError'], ['error-container', 'errorContainer'], ['on-error-container', 'onErrorContainer'],
  ['background', 'background'], ['on-background', 'onBackground'],
  ['surface', 'surface'], ['on-surface', 'onSurface'], ['surface-variant', 'surfaceVariant'], ['on-surface-variant', 'onSurfaceVariant'],
  ['surface-dim', 'surfaceDim'], ['surface-bright', 'surfaceBright'],
  ['surface-container-lowest', 'surfaceContainerLowest'], ['surface-container-low', 'surfaceContainerLow'],
  ['surface-container', 'surfaceContainer'], ['surface-container-high', 'surfaceContainerHigh'], ['surface-container-highest', 'surfaceContainerHighest'],
  ['outline', 'outline'], ['outline-variant', 'outlineVariant'],
  ['inverse-surface', 'inverseSurface'], ['inverse-on-surface', 'inverseOnSurface'], ['inverse-primary', 'inversePrimary'],
  ['surface-tint', 'surfaceTint'], ['shadow', 'shadow'], ['scrim', 'scrim'],
  ['primary-fixed', 'primaryFixed'], ['primary-fixed-dim', 'primaryFixedDim'], ['on-primary-fixed', 'onPrimaryFixed'], ['on-primary-fixed-variant', 'onPrimaryFixedVariant'],
  ['secondary-fixed', 'secondaryFixed'], ['secondary-fixed-dim', 'secondaryFixedDim'], ['on-secondary-fixed', 'onSecondaryFixed'], ['on-secondary-fixed-variant', 'onSecondaryFixedVariant'],
  ['tertiary-fixed', 'tertiaryFixed'], ['tertiary-fixed-dim', 'tertiaryFixedDim'], ['on-tertiary-fixed', 'onTertiaryFixed'], ['on-tertiary-fixed-variant', 'onTertiaryFixedVariant'],
];

const DEFAULT_SEED = '#6750A4';

function seedToArgb(accent: string): number {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})([0-9a-f]{2})?$/i.exec(accent.trim());
  if (!m) return argbFromHex(DEFAULT_SEED);
  let h = m[1];
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  return argbFromHex('#' + h);
}

export function colorVars(accent: string): Record<string, string> {
  const source = Hct.fromInt(seedToArgb(accent));
  const light = new SchemeTonalSpot(source, false, 0);
  const dark = new SchemeTonalSpot(source, true, 0);
  const out: Record<string, string> = {};
  const statics = MaterialDynamicColors as unknown as Record<string, DynamicColor | undefined>;
  for (const [css, key] of ROLES) {
    const dc = statics[key];
    if (!dc || typeof dc.getArgb !== 'function') continue;
    out[`--md-sys-color-${css}`] = `light-dark(${hexFromArgb(dc.getArgb(light))}, ${hexFromArgb(dc.getArgb(dark))})`;
  }
  for (const [name, hue] of [['success', 145], ['warning', 85]] as const) {
    const p = TonalPalette.fromHueAndChroma(hue, 48);
    const t = (l: number, d: number) => `light-dark(${hexFromArgb(p.tone(l))}, ${hexFromArgb(p.tone(d))})`;
    out[`--md-ext-color-${name}`] = t(40, 80);
    out[`--md-ext-color-on-${name}`] = t(100, 20);
    out[`--md-ext-color-${name}-container`] = t(90, 30);
    out[`--md-ext-color-on-${name}-container`] = t(10, 90);
  }
  return out;
}
