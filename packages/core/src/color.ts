/**
 * Normalize any CSS color to #rrggbb, for themes that generate palettes in JS
 * (Material's tonal palettes, Fluent's brand ramp, Linear's LCH surfaces).
 *
 * Works without a DOM for hex, rgb()/rgba() and hsl()/hsla(). In the browser it
 * also resolves anything else the browser understands (named colors, oklch(),
 * color(), color-mix()) through a canvas. Returns null when it cannot resolve
 * the color, so callers can fall back to their default seed.
 */
export function colorToHex(input: string | undefined | null, { dom = true }: { dom?: boolean } = {}): string | null {
  if (!input) return null;
  const s = input.trim().toLowerCase();

  const hex = s.match(/^#([0-9a-f]{3,8})$/);
  if (hex) {
    let h = hex[1];
    if (h.length === 3 || h.length === 4) h = h.slice(0, 3).split('').map((c) => c + c).join('');
    return h.length === 6 || h.length === 8 ? `#${h.slice(0, 6)}` : null;
  }

  const rgb = s.match(/^rgba?\(\s*([\d.]+%?)[\s,]+([\d.]+%?)[\s,]+([\d.]+%?)/);
  if (rgb) return toHex(rgb.slice(1, 4).map((v) => (v.endsWith('%') ? (parseFloat(v) / 100) * 255 : parseFloat(v))));

  const hsl = s.match(/^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%/);
  if (hsl) {
    const [h, sat, l] = [parseFloat(hsl[1]) / 360, parseFloat(hsl[2]) / 100, parseFloat(hsl[3]) / 100];
    const q = l < 0.5 ? l * (1 + sat) : l + sat - l * sat;
    const p = 2 * l - q;
    const f = (t: number) => {
      const x = ((t % 1) + 1) % 1;
      return x < 1 / 6 ? p + (q - p) * 6 * x : x < 1 / 2 ? q : x < 2 / 3 ? p + (q - p) * (2 / 3 - x) * 6 : p;
    };
    return toHex([f(h + 1 / 3), f(h), f(h - 1 / 3)].map((v) => v * 255));
  }

  // `dom: false` gives the same answer on the server and on the client's first
  // render (no hydration mismatch); resolve the rest after mount.
  if (!dom || typeof document === 'undefined') return null;
  if (typeof CSS !== 'undefined' && !CSS.supports('color', s)) return null;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  // Draw the color and read the pixel back: works for any syntax the browser
  // knows (oklch(), color(), color-mix(), named), where fillStyle may echo the
  // original text instead of a hex value. Alpha is dropped.
  ctx.fillStyle = s;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return toHex([r, g, b]);
}

function toHex(rgb: number[]): string {
  return '#' + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
}
