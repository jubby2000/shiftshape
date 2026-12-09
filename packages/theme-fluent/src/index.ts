'use client';
import { createElement, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { colorToHex, defineTheme, type ThemeOptions } from '@shapeshift/core';
import { icons } from './icons';
import { colorVars } from './lib/tokens';
import { actions } from './groups/actions';
import { selection } from './groups/selection';
import { textInput } from './groups/text-input';
import { pickers } from './groups/pickers';
import { overlays } from './groups/overlays';
import { feedback } from './groups/feedback';
import { navigation } from './groups/navigation';
import { dataDisplay } from './groups/data-display';
import { layout } from './groups/layout';
import { appShell } from './groups/app-shell';

export { brandRamp, colorVars, brandSteps } from './lib/tokens';
export { FluentSpinner } from './lib/spinner';

/**
 * Generates the 16-step brand ramp from options.accent (Fluent theme designer algorithm, see
 * lib/brand-ramp.ts) and writes every alias color token (`--colorNeutralForeground1`, ...) as
 * `light-dark(light, dark)`. Written inline on a `display: contents` wrapper (SSR-safe) and mirrored
 * onto the themed root element so `--ss-page-bg` / `--ss-page-fg` resolve there too.
 */
function Root({ children, options }: { children: ReactNode; options: Required<ThemeOptions> }) {
  // Any CSS color works as the accent (see Material's Root for the SSR-safe pattern).
  const [seed, setSeed] = useState(() => colorToHex(options.accent, { dom: false }) ?? '#0F6CBD');
  useEffect(() => {
    setSeed(colorToHex(options.accent) ?? '#0F6CBD');
  }, [options.accent]);
  const vars = useMemo(() => colorVars(seed), [seed]);
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const host = ref.current?.parentElement;
    if (!host) return undefined;
    for (const [k, v] of Object.entries(vars)) host.style.setProperty(k, v);
    return () => {
      for (const k of Object.keys(vars)) host.style.removeProperty(k);
    };
  }, [vars]);
  return createElement('div', { ref, 'data-fl-root': '', style: { display: 'contents', ...vars } as CSSProperties }, children);
}

export const fluent = defineTheme({
  id: 'fluent',
  name: 'Fluent 2',
  defaultAccent: '#0F6CBD',
  icons,
  Root,
  components: { ...actions, ...selection, ...textInput, ...pickers, ...overlays, ...feedback, ...navigation, ...dataDisplay, ...layout, ...appShell },
});
