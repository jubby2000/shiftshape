import type { IconName, Tone } from '@shiftshape/core';

/** Contract tone -> icon name. Polaris Banner uses info / success / warning / critical glyphs. */
export const toneIcon: Record<Tone, IconName> = {
  neutral: 'info',
  accent: 'info',
  positive: 'success',
  warning: 'warning',
  critical: 'error',
};

/**
 * Contract tone -> Polaris Banner tone (polaris-react Banner: info, success, warning, critical).
 * neutral and accent both read as the info banner; neutral keeps the grey secondary surface.
 */
export const bannerTone: Record<Tone, 'info' | 'success' | 'warning' | 'critical' | 'neutral'> = {
  neutral: 'neutral',
  accent: 'info',
  positive: 'success',
  warning: 'warning',
  critical: 'critical',
};
