'use client';
import type { CSSProperties } from 'react';
import { radius, space, useLayout, type ThemeComponents } from '@shiftshape/core';
import { cx } from '../lib/parts';
import { clampProps, layerOf } from '../lib/layers';

// Carbon: Surface, Text, Heading. Styles in ../styles/layout.css.
//
// Surface = Carbon layers. A non-base surface at depth d paints layer-0{min(d,3)} and puts its
// children one layer deeper (lib/layers.ts), so fields and nested tiles pick the right token.
//   base     the page background (--cds-background), no padding: a pane
//   raised   a tile: the layer colour, no border, no shadow (Carbon tiles are flat)
//   sunken   a well: layer-accent on light, the layer beneath on dark, with a subtle border
//   floating an overlay: the layer colour with Carbon's overlay shadow (0 2px 6px shadow)
// Heading size -> Carbon token: display heading-06 (42 light), xl heading-05 (32), lg heading-04 (28),
// md heading-03 (20), sm heading-02 (16 semibold), xs heading-01 (14 semibold).
const levelSize = { 1: 'xl', 2: 'lg', 3: 'md', 4: 'sm', 5: 'xs', 6: 'xs' } as const;

export const layout: Partial<ThemeComponents> = {
  Surface({ children, variant = 'base', padding, radius: r, as: Tag = 'div', width, 'aria-label': ariaLabel }) {
    const depth = useLayout().depth;
    const layered = variant !== 'base';
    const { n, ctx } = layerOf(depth);
    return (
      <Tag
        className={cx('carbon-surface', width === 'full' && 'carbon-surface--full', width === 'fit' && 'carbon-surface--fit')}
        data-variant={variant}
        data-cds-layer={layered ? ctx : undefined}
        aria-label={ariaLabel}
        style={
          {
            ...(layered ? { '--cds-surface-n': `var(--cds-layer-0${n})`, '--cds-surface-accent': `var(--cds-layer-accent-0${n})`, '--cds-surface-under': `var(--cds-layer-background-0${n})`, '--cds-surface-border': `var(--cds-border-subtle-0${n})` } : null),
            ...(padding ? { padding: space(padding), '--ss-surface-padding': space(padding) } : null),
            ...(r ? { '--ss-surface-radius': radius(r) } : null),
          } as CSSProperties
        }
      >
        {children}
      </Tag>
    );
  },

  Text({ children, variant = 'body', size = 'md', weight, tone = 'default', align, truncate, as: Tag = 'span' }) {
    const c = clampProps(truncate);
    return (
      <Tag className="carbon-text" data-variant={variant} data-size={size} data-weight={weight} data-tone={tone} data-align={align} {...c.attrs} style={c.style}>
        {children}
      </Tag>
    );
  },

  Heading({ children, level = 2, size, tone = 'default', align, truncate }) {
    const Tag = `h${level}` as 'h1';
    const c = clampProps(truncate);
    return (
      <Tag className="carbon-heading" data-size={size ?? levelSize[level]} data-tone={tone} data-align={align} {...c.attrs} style={c.style}>
        {children}
      </Tag>
    );
  },
};
