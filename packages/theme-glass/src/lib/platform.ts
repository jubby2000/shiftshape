'use client';
/**
 * Platform metrics. CSS is the primary switch: tokens.css sets the same
 * custom properties (--gl-h-md, --gl-fs-body ...) for macOS by default, iOS
 * under [data-ss-platform='ios'], and iOS for [data-ss-platform='auto'] when
 * (pointer: coarse). Prefer those variables and the display toggles
 * `--gl-ios-d` / `--gl-mac-d` (render both structures, show one) so there is
 * no hydration flash. Use `usePlatform()` only when JS must branch.
 *
 * Numbers (px): macOS NSControl heights mini 16 / small 19 / regular 22 /
 * large 28 (Apple HIG "Buttons", macOS); iOS minimum hit target 44 (HIG
 * "Layout"); UISwitch 51 x 31 with a 27 thumb (UIKit); macOS NSSwitch 38 x 22.
 */
import { useSyncExternalStore } from 'react';
import { useThemeOptions } from '@shiftshape/core';

export type Platform = 'ios' | 'macos';

export const platformMetrics = {
  ios: { controlSm: 32, controlMd: 44, controlLg: 50, body: 17, hitTarget: 44, switch: [51, 31], thumb: 27 },
  macos: { controlSm: 19, controlMd: 22, controlLg: 28, body: 13, hitTarget: 22, switch: [38, 22], thumb: 18 },
} as const;

const mq = '(pointer: coarse)';
const subscribe = (cb: () => void) => {
  const m = window.matchMedia(mq);
  m.addEventListener('change', cb);
  return () => m.removeEventListener('change', cb);
};

/** Resolved platform ('auto' -> iOS on touch screens). Server renders macOS. */
export function usePlatform(): Platform {
  const { platform, density } = useThemeOptions();
  const coarse = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(mq).matches,
    () => false,
  );
  return platform === 'auto' ? (density === 'touch' || (coarse && density !== 'compact') ? 'ios' : 'macos') : platform;
}
