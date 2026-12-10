import type { IconName, Tone } from '@shiftshape/core';

/** Icon drawn in the Note (Alert) and Toast for each tone. */
export const toneIcon: Record<Tone, IconName> = {
  neutral: 'info',
  accent: 'info',
  positive: 'success',
  warning: 'warning',
  critical: 'error',
};

/** Tone -> Geist colour scale name (neutral = gray). */
export const toneScale: Record<Tone, string> = {
  neutral: 'gray',
  accent: 'blue',
  positive: 'green',
  warning: 'amber',
  critical: 'red',
};
