'use client';
import { UNSTABLE_ToastQueue as ToastQueue } from 'react-aria-components';
import { flushSync } from 'react-dom';
import type { ToastOptions } from './contract';

/**
 * One app-wide toast queue. Themes' <ToastRegion> renders it; apps call toast().
 * flushSync lets the theme run a View Transition for enter/exit if it wants.
 */
export const toastQueue = new ToastQueue<ToastOptions>({
  maxVisibleToasts: 3,
  wrapUpdate(fn) {
    if (typeof document !== 'undefined' && 'startViewTransition' in document) {
      (document as Document & { startViewTransition: (cb: () => void) => unknown }).startViewTransition(() => flushSync(fn));
    } else {
      fn();
    }
  },
});

export function toast(options: ToastOptions): string {
  return toastQueue.add(options, { timeout: options.timeout === 0 ? undefined : (options.timeout ?? 5000) });
}
