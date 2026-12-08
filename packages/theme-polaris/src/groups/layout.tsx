'use client';
import type { CSSProperties } from 'react';
import { radius as radiusVar, space, useLayout, type Radius, type SurfaceProps, type ThemeComponents } from '@shapeshift/core';
import { clampProps, concentric } from '../lib/layout-parts';
import { cx } from '../lib/parts';

// Polaris: Surface, Text, Heading. Styles in ../styles/layout.css.
//
// Surface variant -> Polaris:
//   base     plain page background (no card)
//   raised   Card: bg-surface, border-radius-300 (12px), ShadowBevel (shadow-100 + bevel-100) (Card.tsx)
//   sunken   Box background bg-surface-secondary, border-radius-200 (8px)
//   floating Popover / Modal surface: bg-surface, radius 12, shadow-400 + bevel
// Heading size -> Polaris Text variant: display heading-2xl, xl heading-xl, lg heading-lg, md heading-md,
//   sm heading-sm, xs heading-xs. heading-3xl (36px) is not used: Shopify admin never goes above 30px.

const levelSize = { 1: 'xl', 2: 'lg', 3: 'md', 4: 'sm', 5: 'xs', 6: 'xs' } as const;
const defaultRadius: Record<NonNullable<SurfaceProps['variant']>, Radius> = { base: 'none', raised: 'lg', sunken: 'md', floating: 'lg' };
const widthCss = { auto: 'auto', full: '100%', fit: 'fit-content' } as const;

function Surface(p: SurfaceProps) {
  const variant = p.variant ?? 'base';
  const depth = useLayout().depth;
  const Tag = p.as ?? 'div';
  const pad = space(p.padding ?? 'none');
  const r = p.radius;
  const none = (r ?? defaultRadius[variant]) === 'none' || r === 'full';
  const style: CSSProperties = {
    padding: pad,
    width: p.width ? widthCss[p.width] : undefined,
    ...concentric({
      parentDepth: depth,
      padding: pad,
      fallback: radiusVar(defaultRadius[variant]),
      explicit: r === undefined ? undefined : radiusVar(r),
      exports: !none && variant !== 'base',
      reads: variant === 'raised' || variant === 'sunken',
    }),
  };
  return (
    <Tag className={cx('polaris-surface')} data-variant={variant} aria-label={p['aria-label']} style={style}>
      {p.children}
    </Tag>
  );
}

export const layout: Partial<ThemeComponents> = {
  Surface,

  Text({ children, variant = 'body', size = 'md', weight, tone = 'default', align, truncate, as: Tag = 'span' }) {
    const c = clampProps(truncate);
    return (
      <Tag className="polaris-text" data-variant={variant} data-size={size} data-weight={weight} data-tone={tone} data-align={align} {...c.attrs} style={c.style}>
        {children}
      </Tag>
    );
  },

  Heading({ children, level = 2, size, tone = 'default', align, truncate }) {
    const Tag = `h${level}` as 'h1';
    const c = clampProps(truncate);
    return (
      <Tag className="polaris-heading" data-size={size ?? levelSize[level]} data-tone={tone} data-align={align} {...c.attrs} style={c.style}>
        {children}
      </Tag>
    );
  },
};
