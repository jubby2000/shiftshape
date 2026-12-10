'use client';
import { createElement, type CSSProperties } from 'react';
import { radius, space, useLayout, type ThemeComponents } from '@shiftshape/core';
import { concentricStyle } from '../lib/layout-concentric';

// Material 3 Expressive: Surface, Text, Heading. Styles in ../styles/layout.css.

const Surface: ThemeComponents['Surface'] = ({ children, variant = 'base', padding, radius: r, as = 'div', width, ...aria }) => {
  const { depth } = useLayout();
  const style: CSSProperties = concentricStyle(depth, r && radius(r), padding && space(padding));
  if (padding) style.padding = space(padding);
  if (width === 'full') style.width = '100%';
  else if (width === 'fit') style.width = 'fit-content';
  return createElement(as, { className: `material-surface material-surface--${variant}`, style, ...aria }, children);
};

const textSize = { sm: 'small', md: 'medium', lg: 'large' } as const;

/** true or 1: one line with ellipsis. n > 1: -webkit-line-clamp. */
function truncation(truncate: boolean | number | undefined, style: CSSProperties): string | undefined {
  if (!truncate) return undefined;
  if (truncate === true || truncate === 1) return '1';
  (style as Record<string, unknown>)['--md-lines'] = truncate;
  return 'n';
}

const Text: ThemeComponents['Text'] = ({ children, variant = 'body', size = 'md', weight, tone = 'default', align, truncate, as = 'span' }) => {
  const style: CSSProperties = {};
  if (align) (style as Record<string, unknown>)['--md-align'] = align;
  // caption is body-small; code uses the body sizes in a monospace face.
  const role = variant === 'label' ? `label-${textSize[size]}` : variant === 'caption' ? 'body-small' : `body-${textSize[size]}`;
  return createElement(
    as,
    { className: 'material-text', 'data-variant': variant, 'data-md-role': role, 'data-tone': tone, 'data-weight': weight, 'data-truncate': truncation(truncate, style), style },
    children,
  );
};

// Headline roles use the Expressive emphasized weight (see layout.css).
const headingRole = {
  display: 'display-medium', xl: 'headline-large', lg: 'headline-medium', md: 'headline-small', sm: 'title-medium', xs: 'title-small',
} as const;
const levelSize = { 1: 'xl', 2: 'lg', 3: 'md', 4: 'sm', 5: 'xs', 6: 'xs' } as const;

const Heading: ThemeComponents['Heading'] = ({ children, level = 2, size, tone = 'default', align, truncate }) => {
  const style: CSSProperties = {};
  if (align) (style as Record<string, unknown>)['--md-align'] = align;
  return createElement(
    `h${level}`,
    { className: 'material-heading', 'data-md-role': headingRole[size ?? levelSize[level]], 'data-tone': tone, 'data-truncate': truncation(truncate, style), style },
    children,
  );
};

export const layout: Partial<ThemeComponents> = { Surface, Text, Heading };
