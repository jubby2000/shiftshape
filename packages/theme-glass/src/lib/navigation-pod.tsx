'use client';
import type { ReactNode } from 'react';
import { useThemeOptions } from '@shapeshift/core';
import { useGlass, type GlassMaterial } from './glass';

/**
 * A group of controls that is a Liquid Glass capsule in `liquid` mode (iOS 26 and macOS 26
 * put toolbar and navigation-bar items in floating glass groups) and a plain wrapper in
 * `frosted` mode, where bars carry the material instead.
 */
export function Pod({
  className,
  children,
  material = 'regular',
  radius = 'capsule',
}: {
  className?: string;
  children: ReactNode;
  material?: GlassMaterial;
  radius?: number | 'capsule';
}) {
  const { glass } = useThemeOptions();
  const g = useGlass({ material, radius });
  const on = glass === 'liquid';
  return (
    <div ref={on ? g.ref : undefined} className={[className, on && g.className].filter(Boolean).join(' ')} style={on ? g.style : undefined}>
      {children}
    </div>
  );
}
