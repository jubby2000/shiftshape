/**
 * Displacement map for Liquid Glass refraction (client only: uses <canvas>).
 *
 * Model (after https://kube.io/blog/liquid-glass-css-svg/, written from the
 * article's maths, not copied): a rounded rectangle whose outer `bezel` px form
 * a convex "squircle" lens, height f(t) = (1 - (1 - t)^4)^(1/4), t = 0 at the
 * edge, 1 where the surface turns flat. At each bezel pixel the surface slope
 * gives the incidence angle θ1; Snell's law with n = 1.5 gives θ2; the ray
 * lands tan(θ1 - θ2) * (glass depth below the surface) away, towards the
 * interior. Magnitudes are normalised to 1 and encoded as
 * R = 128 + 127 * dx, G = 128 + 127 * dy; the filter's `scale` restores px.
 */
export interface DisplacementSpec {
  w: number;
  h: number;
  /** Corner radius in px (min(w,h)/2 for a capsule). */
  r: number;
  /** Width of the refracting rim in px. */
  bezel: number;
}

const N_GLASS = 1.5;
const f = (t: number) => Math.pow(1 - Math.pow(1 - t, 4), 0.25);

const cache = new Map<string, { href: string; scale: number }>();

export function displacementMap(spec: DisplacementSpec): { href: string; scale: number } {
  const key = `${spec.w}x${spec.h}r${spec.r}b${spec.bezel}`;
  const hit = cache.get(key);
  if (hit) return hit;

  // Cap the bitmap; feImage stretches it back to w x h.
  const s = Math.min(1, 360 / Math.max(spec.w, spec.h));
  const W = Math.max(2, Math.round(spec.w * s));
  const H = Math.max(2, Math.round(spec.h * s));
  const r = Math.min(spec.r, spec.w / 2, spec.h / 2) * s;
  const bezel = Math.max(1, Math.min(spec.bezel, Math.min(spec.w, spec.h) / 2)) * s;
  const thick = bezel * 0.9;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { href: '', scale: 0 };
  const img = ctx.createImageData(W, H);
  const mag = new Float32Array(W * H);
  const nx = new Float32Array(W * H);
  const ny = new Float32Array(W * H);
  let max = 1e-6;

  const hx = W / 2 - r;
  const hy = H / 2 - r;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const px = x + 0.5 - W / 2;
      const py = y + 0.5 - H / 2;
      const qx = Math.abs(px) - hx;
      const qy = Math.abs(py) - hy;
      const out = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      const depth = -out;
      if (depth < 0 || depth >= bezel) continue;
      // Outward normal of the rounded rect, then flip: samples come from inside.
      let ox: number;
      let oy: number;
      if (qx > 0 && qy > 0) {
        const l = Math.hypot(qx, qy) || 1;
        ox = (Math.sign(px) * qx) / l;
        oy = (Math.sign(py) * qy) / l;
      } else if (qx > qy) {
        ox = Math.sign(px);
        oy = 0;
      } else {
        ox = 0;
        oy = Math.sign(py);
      }
      const t = depth / bezel;
      const d = 0.001;
      const slope = ((f(Math.min(1, t + d)) - f(Math.max(0, t - d))) / (Math.min(1, t + d) - Math.max(0, t - d))) * (thick / bezel);
      const th1 = Math.atan(slope);
      const th2 = Math.asin(Math.sin(th1) / N_GLASS);
      const m = (f(t) * thick + thick * 0.25) * Math.tan(th1 - th2);
      const i = y * W + x;
      mag[i] = m;
      nx[i] = -ox;
      ny[i] = -oy;
      if (m > max) max = m;
    }
  }
  for (let i = 0; i < W * H; i++) {
    const m = mag[i] / max;
    img.data[i * 4] = Math.round(128 + nx[i] * m * 127);
    img.data[i * 4 + 1] = Math.round(128 + ny[i] * m * 127);
    img.data[i * 4 + 2] = 128;
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  // Peak displacement is about 0.6 of the bezel; feDisplacementMap moves by scale * (C - 0.5).
  const out = { href: canvas.toDataURL('image/png'), scale: Math.round(spec.bezel * 0.6 * 2) };
  cache.set(key, out);
  return out;
}
