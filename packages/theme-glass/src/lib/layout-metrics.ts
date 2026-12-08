/**
 * Layout metrics shared by groups/layout.tsx and styles/layout.css.
 * radiusPx mirrors the --ss-radius-* values in layout.css (macOS, iOS) because
 * useGlass needs a number (the quoted visual radius; CSS multiplies by --gl-k for squircles) for its refraction map. Keep the two in sync.
 */
import type { Radius } from '@shapeshift/core';

export const radiusPx: Record<Exclude<Radius, 'none' | 'full'>, { macos: number; ios: number }> = {
  sm: { macos: 6, ios: 6 },
  md: { macos: 8, ios: 10 },
  lg: { macos: 13, ios: 16 },
  xl: { macos: 18, ios: 22 },
};

/** Surface default radius per variant (a Radius step). */
export const surfaceRadius = { base: 'none', raised: 'md', sunken: 'md', floating: 'xl' } as const;

export const headingSizeForLevel = { 1: 'xl', 2: 'lg', 3: 'md', 4: 'sm', 5: 'xs', 6: 'xs' } as const;
