'use client';

/**
 * M3 Expressive loading indicator: a filled shape that morphs through a sequence of
 * polygons while rotating. Sizes follow LoadingIndicatorTokens (container 48dp, active
 * indicator 38dp), so the shape is drawn at 38/48 of `size`.
 * Source: Compose Material3 tokens/LoadingIndicatorTokens.kt; the morph sequence
 * (soft burst, 9-sided cookie, pentagon, pill, sunny, 4-sided cookie, oval) follows
 * LoadingIndicatorDefaults.IndeterminateIndicatorPolygons.
 *
 * Usage: <LoadingIndicator size={24} />  (color = currentColor; wrap in a color to tint)
 * shortcut: shapes are 48-point radial approximations, not the exact RoundedPolygon
 * curves; SMIL morph keeps running under prefers-reduced-motion (only the rotation stops).
 */

const N = 48;

function shape(r: (t: number) => number): string {
  const pts: string[] = [];
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2;
    const rr = r(t) * 50;
    pts.push(`${(50 + rr * Math.cos(t)).toFixed(2)},${(50 + rr * Math.sin(t)).toFixed(2)}`);
  }
  return pts.join(' ');
}

const poly = (n: number, round: number) => (t: number) => {
  // regular n-gon radial function, softened toward a circle by `round` (0 sharp .. 1 circle)
  const a = Math.PI / n;
  const k = ((t % (2 * a)) + 2 * a) % (2 * a) - a;
  const sharp = Math.cos(a) / Math.cos(k);
  return 0.9 * (sharp * (1 - round) + round);
};

const SHAPES = [
  shape((t) => 0.78 + 0.16 * Math.cos(10 * t)), // soft burst
  shape((t) => 0.84 + 0.1 * Math.cos(9 * t)), // 9-sided cookie
  shape(poly(5, 0.45)), // pentagon
  shape((t) => 0.95 / Math.pow(Math.pow(Math.abs(Math.cos(t)) / 1, 4) + Math.pow(Math.abs(Math.sin(t)) / 0.62, 4), 0.25)), // pill
  shape((t) => 0.8 + 0.14 * Math.cos(8 * t)), // sunny
  shape((t) => 0.84 + 0.1 * Math.cos(4 * t)), // 4-sided cookie
  shape((t) => 0.9 / Math.sqrt(Math.pow(Math.cos(t) / 1, 2) + Math.pow(Math.sin(t) / 0.72, 2))), // oval
];

const VALUES = [...SHAPES, SHAPES[0]].join(';');

export function LoadingIndicator({ size = 48 }: { size?: number }) {
  const s = (size * 38) / 48;
  return (
    <span className="md-loading-indicator" style={{ width: size, height: size }} aria-hidden>
      <svg className="md-loading-indicator__svg" width={s} height={s} viewBox="0 0 100 100" fill="currentColor">
        <polygon points={SHAPES[0]}>
          <animate
            attributeName="points"
            dur="4.9s"
            repeatCount="indefinite"
            calcMode="spline"
            values={VALUES}
            keyTimes="0;0.1429;0.2857;0.4286;0.5714;0.7143;0.8571;1"
            keySplines={Array(7).fill('0.2 0 0 1').join(';')}
          />
        </polygon>
      </svg>
    </span>
  );
}
