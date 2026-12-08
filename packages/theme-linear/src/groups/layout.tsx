'use client';
import { createElement, type CSSProperties } from 'react';
import { radius, space, useLayout, type ThemeComponents } from '@shapeshift/core';
import { concentricStyle } from '../lib/layout-concentric';
import { clampProps, cx } from '../lib/parts';

// Linear: Surface, Text, Heading. Styles in ../styles/layout.css.

const Surface: ThemeComponents['Surface'] = ({ children, variant = 'base', padding, radius: r, as = 'div', width, 'aria-label': ariaLabel }) => {
  const { depth } = useLayout();
  // A base Surface is only a pane background: it neither pads nor publishes a corner.
  const style: CSSProperties =
    variant === 'base' ? { padding: padding && space(padding) } : { ...concentricStyle(depth, r && radius(r), padding && space(padding)), padding: padding && space(padding) };
  if (variant === 'base') (style as Record<string, unknown>)['--ss-surface-padding'] = padding ? space(padding) : '0px';
  return createElement(
    as,
    {
      className: cx('ln-surface', width === 'full' && 'ln-surface--full', width === 'fit' && 'ln-surface--fit'),
      'data-variant': variant,
      'aria-label': ariaLabel,
      style,
    },
    children,
  );
};

const Text: ThemeComponents['Text'] = ({ children, variant = 'body', size = 'md', weight, tone = 'default', align, truncate, as = 'span' }) => {
  const c = clampProps(truncate);
  return createElement(
    as,
    { className: 'ln-text', 'data-variant': variant, 'data-size': size, 'data-weight': weight, 'data-tone': tone, 'data-align': align, ...c.attrs, style: c.style },
    children,
  );
};

const levelSize = { 1: 'xl', 2: 'lg', 3: 'md', 4: 'sm', 5: 'xs', 6: 'xs' } as const;

const Heading: ThemeComponents['Heading'] = ({ children, level = 2, size, tone = 'default', align, truncate }) => {
  const c = clampProps(truncate);
  return createElement(
    `h${level}`,
    { className: 'ln-heading', 'data-size': size ?? levelSize[level], 'data-tone': tone, 'data-align': align, ...c.attrs, style: c.style },
    children,
  );
};

export const layout: Partial<ThemeComponents> = { Surface, Text, Heading };
