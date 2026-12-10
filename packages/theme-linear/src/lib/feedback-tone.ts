import type { IconName, Tone } from '@shiftshape/core';

/** Icon shown in Alert and Toast for each tone. */
export const toneIcon: Record<Tone, IconName> = {
  neutral: 'info',
  accent: 'info',
  positive: 'success',
  warning: 'warning',
  critical: 'error',
};
