'use client';
import type { CSSProperties } from 'react';
import { radius, space, type ThemeComponents } from '@shapeshift/core';
import { cx } from '../lib/parts';
import { clampProps } from '../lib/layout-parts';

// Brutal: Surface, Text, Heading. Styles in ../styles/layout.css.
const levelSize = { 1: 'xl', 2: 'lg', 3: 'md', 4: 'sm', 5: 'xs', 6: 'xs' } as const;

export const layout: Partial<ThemeComponents> = {
  Surface({ children, variant = 'base', padding, radius: r, as: Tag = 'div', width, 'aria-label': ariaLabel }) {
    return (
      <Tag
        className={cx('brutal-surface', width === 'full' && 'brutal-surface--full', width === 'fit' && 'brutal-surface--fit')}
        data-variant={variant}
        aria-label={ariaLabel}
        style={{
          ...(padding ? { padding: space(padding), '--ss-surface-padding': space(padding) } : null),
          ...(r ? { '--ss-surface-radius': radius(r) } : null),
        } as CSSProperties}
      >
        {children}
      </Tag>
    );
  },

  Text({ children, variant = 'body', size = 'md', weight, tone = 'default', align, truncate, as: Tag = 'span' }) {
    const c = clampProps(truncate);
    return (
      <Tag
        className="brutal-text"
        data-variant={variant}
        data-size={size}
        data-weight={weight}
        data-tone={tone}
        data-align={align}
        {...c.attrs}
        style={c.style}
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
        className="brutal-heading"
        data-size={size ?? levelSize[level]}
        data-tone={tone}
        data-align={align}
        {...c.attrs}
        style={c.style}
      >
        {children}
      </Tag>
    );
  },
};
