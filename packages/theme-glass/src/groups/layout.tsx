'use client';
import type { CSSProperties } from 'react';
import { radius as radiusVar, space, useLayout, type HeadingProps, type SurfaceProps, type TextProps, type ThemeComponents } from '@shapeshift/core';
import { useGlass } from '../lib/glass';
import { concentric } from '../lib/layout-concentric';
import { headingSizeForLevel, radiusPx, surfaceRadius } from '../lib/layout-metrics';
import { usePlatform } from '../lib/platform';

// Apple: Surface, Text, Heading. Styles in ../styles/layout.css.

const widthCss = { auto: 'auto', full: '100%', fit: 'fit-content' } as const;

function surfaceStyle(p: SurfaceProps, depth: number): CSSProperties {
  const variant = p.variant ?? 'base';
  const padding = space(p.padding ?? (variant !== 'base' ? 'md' : 'none'));
  const def = surfaceRadius[variant];
  const r = p.radius;
  const none = (r ?? def) === 'none' || r === 'full';
  return {
    padding,
    ...concentric({
      parentDepth: depth,
      padding,
      fallback: radiusVar(def),
      explicit: r === undefined ? undefined : radiusVar(r),
      exports: !none && variant !== 'base',
      reads: variant !== 'base' && variant !== 'floating',
    }),
    // floating glass takes its corner from useGlass (.gl-glass, --gl-r)
    ...(variant === 'floating' ? { borderRadius: undefined } : {}),
    width: p.width ? widthCss[p.width] : undefined,
  };
}

function FloatingSurface(p: SurfaceProps) {
  const platform = usePlatform();
  const depth = useLayout().depth;
  const r = p.radius ?? surfaceRadius.floating;
  const px = r === 'none' ? 0 : r === 'full' ? 'capsule' : radiusPx[r][platform === 'ios' ? 'ios' : 'macos'];
  const g = useGlass({ material: 'regular', radius: px });
  const Tag = p.as ?? 'div';
  return (
    <Tag
      ref={g.ref}
      className={`glass-surface ${g.className}`}
      data-variant="floating"
      aria-label={p['aria-label']}
      style={{ ...g.style, ...surfaceStyle(p, depth) }}
    >
      {p.children}
    </Tag>
  );
}

function Surface(p: SurfaceProps) {
  const variant = p.variant ?? 'base';
  const depth = useLayout().depth;
  if (variant === 'floating') return <FloatingSurface {...p} variant="floating" />;
  const Tag = p.as ?? 'div';
  return (
    <Tag className="glass-surface gl-squircle" data-variant={variant} aria-label={p['aria-label']} style={surfaceStyle({ ...p, variant }, depth)}>
      {p.children}
    </Tag>
  );
}

function truncation(t: boolean | number | undefined) {
  if (!t) return {};
  return t === true || t === 1
    ? { 'data-truncate': 'line' }
    : { 'data-truncate': 'lines', style: { '--gl-lines': t } as CSSProperties };
}

function Text(p: TextProps) {
  const Tag = p.as ?? 'span';
  return (
    <Tag
      className="glass-text"
      data-variant={p.variant ?? 'body'}
      data-size={p.size ?? 'md'}
      data-weight={p.weight}
      data-tone={p.tone ?? 'default'}
      data-align={p.align}
      {...truncation(p.truncate)}
    >
      {p.children}
    </Tag>
  );
}

function Heading(p: HeadingProps) {
  const level = p.level ?? 2;
  const Tag = `h${level}` as 'h1';
  return (
    <Tag
      className="glass-heading"
      data-size={p.size ?? headingSizeForLevel[level]}
      data-tone={p.tone ?? 'default'}
      data-align={p.align}
      {...truncation(p.truncate)}
    >
      {p.children}
    </Tag>
  );
}

export const layout: Partial<ThemeComponents> = { Surface, Text, Heading };
