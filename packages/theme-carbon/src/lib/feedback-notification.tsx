'use client';
/**
 * Shared pieces of Carbon's Inline / Toast / Actionable notification.
 * Tone -> Carbon kind: neutral and accent -> info, positive -> success, warning -> warning, critical -> error.
 * CSS: styles/feedback.css (.carbon-notif*).
 */
import { Icon, type Tone } from '@shapeshift/core';

export type NotifKind = 'info' | 'success' | 'warning' | 'error';

export const notifKind: Record<Tone, NotifKind> = {
  neutral: 'info',
  accent: 'info',
  positive: 'success',
  warning: 'warning',
  critical: 'error',
};

/**
 * The status glyph (16px). Warning is Carbon's WarningAltFilled: a solid triangle with a black
 * exclamation mark (not a knock-out), so it is drawn here; the other three are the theme's filled icons.
 */
export function NotifIcon({ kind, size = 16 }: { kind: NotifKind; size?: number }) {
  if (kind === 'warning') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden focusable="false">
        <path d="M16 3L30 28H2z" fill="currentColor" />
        <path d="M15 11.5h2v9h-2zM15 22.5h2v2.5h-2z" fill="#161616" />
      </svg>
    );
  }
  return <Icon name={kind === 'success' ? 'success' : kind === 'error' ? 'error' : 'info'} size={size} />;
}
