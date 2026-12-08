/**
 * Apple activity indicator (UIActivityIndicatorView / NSProgressIndicator spinning style):
 * 12 rounded spokes whose opacity ramps from 1 to ~0.15, rotated in 12 discrete
 * steps per second (steps(12)). Sized and colored by the parent (1em, currentColor).
 * Styles: .glass-activity in styles/actions.css.
 */
const SPOKES = 12;

export function ActivityIndicator({ size }: { size?: number | string }) {
  const s = size ?? '1em';
  return (
    <svg className="glass-activity" width={s} height={s} viewBox="0 0 24 24" aria-hidden focusable="false">
      {Array.from({ length: SPOKES }, (_, i) => (
        <rect
          key={i}
          x="10.9"
          y="2"
          width="2.2"
          height="6"
          rx="1.1"
          fill="currentColor"
          opacity={Math.max(0.15, 1 - (((SPOKES - i) % SPOKES) * 0.85) / (SPOKES - 1))}
          transform={`rotate(${i * 30} 12 12)`}
        />
      ))}
    </svg>
  );
}
