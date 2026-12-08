import type { IconName, Tone } from '@shapeshift/core';

/** Icon drawn in the Alert's icon block for each tone. */
export const toneIcon: Record<Tone, IconName> = {
  neutral: 'info',
  accent: 'info',
  positive: 'success',
  warning: 'warning',
  critical: 'error',
};
