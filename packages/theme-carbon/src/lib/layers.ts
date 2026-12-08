import type { CSSProperties } from 'react';

/**
 * Carbon layering (packages/themes "layer" tokens, the <Layer> component).
 *
 * A surface at core layout depth `d` (useLayout().depth, 1 for the first non-base Surface/Card)
 * paints `--cds-layer-0{n}` with n = min(d, 3), and puts everything inside it one level deeper:
 * data-cds-layer="1" re-points the context tokens (--cds-layer, --cds-field, --cds-border-subtle...)
 * to their -02 values, "2" to -03 (tokens.css). Components inside read only the context tokens,
 * so a text field in a tile automatically uses field-02, as in Carbon.
 *
 * Use from any group (Card, Dialog, Popover...):
 *   const { n, ctx } = layerOf(useLayout().depth);
 *   <div data-cds-layer={ctx} style={{ background: `var(--cds-layer-0${n})` }}>
 */
export function layerOf(depth: number): { n: 1 | 2 | 3; ctx: 1 | 2 } {
  const n = Math.min(Math.max(depth, 1), 3) as 1 | 2 | 3;
  return { n, ctx: Math.min(n, 2) as 1 | 2 };
}

/** Truncate: true = one line, n = clamp n lines. Returns data attrs plus the clamp variable. */
export function clampProps(truncate: boolean | number | undefined): {
  attrs: Record<string, string>;
  style: CSSProperties;
} {
  if (!truncate) return { attrs: {}, style: {} };
  const lines = truncate === true ? 1 : Math.max(1, Math.floor(truncate));
  return {
    attrs: { 'data-truncate': lines === 1 ? 'one' : 'clamp' },
    style: { '--c-lines': lines } as CSSProperties,
  };
}
