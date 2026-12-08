/**
 * Any CSS color to #rrggbb for the brand ramp generator.
 * shortcut: handles #rgb, #rrggbb(aa), rgb()/rgba() and hsl()/hsla() without a DOM; any other syntax
 * (names, oklch, color-mix) is resolved through a 1px canvas in the browser, and falls back to the
 * given default on the server. Upgrade by adding a CSS Color 4 parser if SSR needs those forms.
 */
const hex2 = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}

export function toHex(input: string, fallback: string): string {
  const s = input.trim().toLowerCase();
  let m = s.match(/^#([0-9a-f]{3})$/);
  if (m) return `#${[...m[1]].map((c) => c + c).join('')}`;
  m = s.match(/^#([0-9a-f]{6})(?:[0-9a-f]{2})?$/);
  if (m) return `#${m[1]}`;
  m = s.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/);
  if (m) return `#${hex2(+m[1])}${hex2(+m[2])}${hex2(+m[3])}`;
  m = s.match(/^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%/);
  if (m) {
    const [r, g, b] = hslToRgb(+m[1], +m[2] / 100, +m[3] / 100);
    return `#${hex2(r)}${hex2(g)}${hex2(b)}`;
  }
  if (typeof document !== 'undefined') {
    const ctx = document.createElement('canvas').getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#000';
      ctx.fillStyle = s;
      const v = ctx.fillStyle;
      if (typeof v === 'string' && v.startsWith('#')) return v;
      const rgb = typeof v === 'string' ? v.match(/^rgba?\(\s*([\d.]+),\s*([\d.]+),\s*([\d.]+)/) : null;
      if (rgb) return `#${hex2(+rgb[1])}${hex2(+rgb[2])}${hex2(+rgb[3])}`;
    }
  }
  return fallback;
}
