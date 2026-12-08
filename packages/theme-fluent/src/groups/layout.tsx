'use client';
import { createElement, type CSSProperties } from 'react';
import { radius, space, useLayout, type ThemeComponents } from '@shapeshift/core';
import { concentricStyle } from '../lib/layout-concentric';

// Fluent 2: Surface, Text, Heading. Styles in ../styles/layout.css.

const Surface: ThemeComponents['Surface'] = ({ children, variant = 'base', padding, radius: r, as = 'div', width, ...aria }) => {
  const { depth } = useLayout();
  // A base Surface is a plain pane: it does not take part in the concentric chain.
  const style: CSSProperties = variant === 'base' ? {} : concentricStyle(depth, r && radius(r), padding && space(padding));
  if (variant === 'base' && r) (style as Record<string, string>)['--ss-surface-radius'] = radius(r);
  if (padding) style.padding = space(padding);
  if (width === 'full') style.width = '100%';
  else if (width === 'fit') style.width = 'fit-content';
  const cls = ['fluent-surface', variant === 'floating' && 'fluent-acrylic'].filter(Boolean).join(' ');
  return createElement(as, { className: cls, 'data-variant': variant, style, ...aria }, children);
};

/** true or 1: one line with ellipsis. n > 1: -webkit-line-clamp. */
function truncation(truncate: boolean | number | undefined, style: CSSProperties): string | undefined {
  if (!truncate) return undefined;
  if (truncate === true || truncate === 1) return '1';
  (style as Record<string, unknown>)['--fl-lines'] = truncate;
  return 'n';
}

const Text: ThemeComponents['Text'] = ({ children, variant = 'body', size = 'md', weight, tone = 'default', align, truncate, as = 'span' }) => {
  const style: CSSProperties = {};
  if (align) (style as Record<string, unknown>)['--fl-align'] = align;
  return createElement(
    as,
    { className: 'fluent-text', 'data-variant': variant, 'data-size': size, 'data-weight': weight, 'data-tone': tone, 'data-truncate': truncation(truncate, style), style },
    children,
  );
};

const levelSize = { 1: 'xl', 2: 'lg', 3: 'md', 4: 'sm', 5: 'xs', 6: 'xs' } as const;

const Heading: ThemeComponents['Heading'] = ({ children, level = 2, size, tone = 'default', align, truncate }) => {
  const style: CSSProperties = {};
  if (align) (style as Record<string, unknown>)['--fl-align'] = align;
  return createElement(
    `h${level}`,
    { className: 'fluent-heading', 'data-size': size ?? levelSize[level], 'data-tone': tone, 'data-truncate': truncation(truncate, style), style },
    children,
  );
};

export const layout: Partial<ThemeComponents> = { Surface, Text, Heading };
