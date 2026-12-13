'use client';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  type ComponentType,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { UNSAFE_PortalProvider } from 'react-aria';
import type { ComponentName, ComponentPropsMap } from './contract';

export type ThemeComponents = { [K in ComponentName]: ComponentType<ComponentPropsMap[K]> };

/** Icons every theme ships, drawn in its own style. Apps can use them too. */
export const iconNames = [
  'add', 'close', 'check', 'chevronDown', 'chevronUp', 'chevronStart', 'chevronEnd',
  'search', 'calendar', 'clock', 'menu', 'more', 'settings', 'home', 'person', 'heart',
  'star', 'share', 'trash', 'edit', 'info', 'warning', 'error', 'success', 'mail',
  'folder', 'file', 'bell', 'bold', 'italic', 'underline', 'copy', 'download', 'filter',
  'upload', 'sun', 'moon', 'arrowUp', 'arrowDown',
] as const;
export type IconName = (typeof iconNames)[number];

export interface Theme {
  /** Unique id. Written to `data-ss-theme` on the root, which scopes the theme's CSS. */
  id: string;
  name: string;
  /**
   * Implemented components. Partial while a theme is being built: missing ones
   * render a visible placeholder instead of crashing.
   */
  components: Partial<ThemeComponents>;
  icons: Partial<Record<IconName, ComponentType<{ size?: number }>>>;
  /** Accent used when the app does not pass one. */
  defaultAccent: string;
  /**
   * Optional wrapper rendered inside the themed root, around both the app and
   * the portal host. Use it for computed CSS variables (e.g. a Material scheme
   * from the accent) or shared SVG filter defs (e.g. Liquid Glass refraction).
   */
  Root?: ComponentType<{ children: ReactNode; options: Required<ThemeOptions> }>;
}

export interface ThemeOptions {
  /** 'system' follows prefers-color-scheme. */
  colorScheme?: 'light' | 'dark' | 'system';
  /** Any CSS color. Themes derive their palette from it (Material: tonal palette from a seed). */
  accent?: string;
  /** Apple: 'frosted' (iOS 7-18 material) or 'liquid' (iOS 26 Liquid Glass). Others ignore it. */
  glass?: 'frosted' | 'liquid';
  /** Apple: control metrics. 'auto' = iOS on touch screens, macOS with a mouse. */
  platform?: 'auto' | 'ios' | 'macos';
  /** Material: 'expressive' (M3 Expressive, default) or 'baseline'. */
  expressiveness?: 'baseline' | 'expressive';
  /**
   * Translucent materials. 'system' (default) follows the OS "Reduce transparency"
   * setting; 'full' always shows glass; 'reduced' always uses opaque fallbacks.
   */
  transparency?: 'system' | 'full' | 'reduced';
  /**
   * Control sizes, in every theme. 'touch' = tap targets of 44-48px (the systems' mobile sizes;
   * Material's full 56dp fields; Apple's iOS metrics). 'compact' = the desktop sizes.
   * 'auto' (default) = touch on touch screens, compact with a mouse or trackpad.
   * Themes read it as the --ss-touch CSS variable (0 or 1).
   */
  density?: 'auto' | 'compact' | 'touch';
}

interface ThemeContextValue {
  theme: Theme;
  options: Required<ThemeOptions>;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function defineTheme(theme: Theme): Theme {
  return theme;
}

/**
 * Root of a themed subtree. Renders a <div> carrying the theme's data
 * attributes, and a portal host inside it so popovers and modals stay in
 * the themed subtree (and inherit its CSS variables).
 */
export function ThemeProvider({
  theme,
  children,
  colorScheme = 'system',
  accent,
  glass = 'frosted',
  platform = 'auto',
  expressiveness = 'expressive',
  transparency = 'system',
  density = 'auto',
  paint = true,
  style,
}: ThemeOptions & {
  theme: Theme;
  children: ReactNode;
  /**
   * Paint the theme's page background, text color and font on the root
   * (`--ss-page-bg`, `--ss-page-fg`). Turn off when the provider wraps only part
   * of a page that keeps its own background. Default true.
   */
  paint?: boolean;
  style?: CSSProperties;
}) {
  const portalRef = useRef<HTMLDivElement>(null);
  const getContainer = useCallback(() => portalRef.current, []);
  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      options: { colorScheme, accent: accent ?? theme.defaultAccent, glass, platform, expressiveness, transparency, density },
    }),
    [theme, colorScheme, accent, glass, platform, expressiveness, transparency, density],
  );
  const attrs = useThemeRootAttributes(value);
  return (
    <ThemeContext.Provider value={value}>
      <UNSAFE_PortalProvider getContainer={getContainer}>
        <div
          {...attrs}
          data-ss-paint={paint ? '' : undefined}
          style={{
            ...attrs.style,
            ...(paint ? { background: 'var(--ss-page-bg)', color: 'var(--ss-page-fg)' } : null),
            ...style,
          }}
        >
          <RootWrap theme={theme} options={value.options}>
            {children}
            <div ref={portalRef} data-ss-portal="" />
          </RootWrap>
        </div>
      </UNSAFE_PortalProvider>
    </ThemeContext.Provider>
  );
}

function RootWrap({ theme, options, children }: { theme: Theme; options: Required<ThemeOptions>; children: ReactNode }) {
  const R = theme.Root;
  return R ? <R options={options}>{children}</R> : <>{children}</>;
}

function useThemeRootAttributes({ theme, options }: ThemeContextValue) {
  return {
    'data-ss-theme': theme.id,
    'data-ss-scheme': options.colorScheme,
    'data-ss-glass': options.glass,
    'data-ss-platform': options.platform,
    'data-ss-expressiveness': options.expressiveness,
    'data-ss-transparency': options.transparency,
    'data-ss-density': options.density,
    // Themes read --ss-accent; Material derives a full scheme from it in JS too.
    style: { '--ss-accent': options.accent, colorScheme: options.colorScheme === 'system' ? 'light dark' : options.colorScheme } as CSSProperties,
  };
}

export function useThemeContext(): ThemeContextValue {
  const v = useContext(ThemeContext);
  if (!v) throw new Error('Shiftshape components must be inside <ThemeProvider theme={...}>.');
  return v;
}

export function useTheme(): Theme {
  return useThemeContext().theme;
}

export function useThemeOptions(): Required<ThemeOptions> {
  return useThemeContext().options;
}

/** A theme icon by name, in the active theme's style. */
export function Icon({ name, size }: { name: IconName; size?: number }) {
  const C = useTheme().icons[name];
  if (!C) return <span aria-hidden style={{ display: 'inline-block', width: size ?? 20, height: size ?? 20 }} />;
  return <C size={size} />;
}
