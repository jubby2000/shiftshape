'use client';
import type { CSSProperties } from 'react';
import { radius, space, useLayout, type ThemeComponents } from '@shiftshape/core';
import { cx } from '../lib/parts';
import { clampProps, toneColor } from '../lib/layout-parts';
import { concentric } from '../lib/layout-concentric';

// Geist: Surface, Text, Heading. Styles in ../styles/layout.css.
//
// Surface maps onto the Geist materials (vercel.com/geist/materials):
//   base     the page itself (no material)
//   raised   material-medium: 12px radius, 1px ring + soft 2px/8px shadow
//   sunken   an inset well: gray-100 fill, inset 1px ring, 8px radius (Geist has no named material for it)
//   floating material-menu: 12px radius, ring + 4px/16px lift (the lightest "above the page" material)
// Nested raised/sunken surfaces get concentric corners (rule 12) from lib/layout-concentric.ts.
const levelSize = { 1: 'xl', 2: 'lg', 3: 'md', 4: 'sm', 5: 'xs', 6: 'xs' } as const;

const variantRadius = {
  base: '0px',
  raised: 'var(--geist-material-medium-radius)',
  sunken: 'var(--ss-radius-md)',
  floating: 'var(--geist-material-menu-radius)',
} as const;

export const layout: Partial<ThemeComponents> = {
  Surface({ children, variant = 'base', padding, radius: r, as: Tag = 'div', width, 'aria-label': ariaLabel }) {
    const parent = useLayout();
    const pad = padding ? space(padding) : '0px';
    let style: CSSProperties;
    if (variant === 'base') {
      // A base surface is only a background: no concentric export, no padding unless asked for.
      style = { ...(padding ? { padding: pad } : null), ...(r ? { borderRadius: radius(r) } : null) };
    } else {
      style = concentric({
        parentDepth: parent.depth,
        fallback: variantRadius[variant],
        explicit: r ? radius(r) : undefined,
        padding: pad,
        exports: r !== 'none' && r !== 'full',
        reads: variant !== 'floating',
      });
    }
    return (
      <Tag
        className={cx('geist-surface', width === 'full' && 'geist-surface--full', width === 'fit' && 'geist-surface--fit')}
        data-variant={variant}
        aria-label={ariaLabel}
        style={style}
      >
        {children}
      </Tag>
    );
  },

  Text({ children, variant = 'body', size = 'md', weight, tone = 'default', align, truncate, as: Tag = 'span' }) {
    const c = clampProps(truncate);
    return (
      <Tag
        className="geist-text"
        data-variant={variant}
        data-size={size}
        data-weight={weight}
        data-align={align}
        {...c.attrs}
        style={{ ...c.style, ...(tone !== 'default' ? { color: toneColor[tone] } : null) }}
      >
        {children}
      </Tag>
    );
  },

  Heading({ children, level = 2, size, tone = 'default', align, truncate }) {
    const Tag = `h${level}` as 'h1';
    const c = clampProps(truncate);
    return (
      <Tag
        className="geist-heading"
        data-size={size ?? levelSize[level]}
        data-align={align}
        {...c.attrs}
        style={{ ...c.style, ...(tone !== 'default' ? { color: toneColor[tone] } : null) }}
      >
        {children}
      </Tag>
    );
  },
};
