'use client';
/**
 * AppShell: the page frame of an app. Header (usually <Masthead>), sidebar
 * (usually <Sidebar>), main content, an optional right panel (`aside`) and a
 * footer (usually <Footer>).
 *
 * Theme-neutral: it owns layout and behavior, themes own the look of the parts
 * placed into it. Widths come from theme variables:
 *   --ss-shell-sidebar-{sm,md,lg}, --ss-shell-aside-{sm,md,lg}  (fallbacks 200/256/320 and 280/340/420)
 *   --ss-shell-duration, --ss-shell-easing                       (slide motion)
 *   --ss-shell-divider                                           (line between regions; default --ss-border-color)
 *
 * Below `collapseBelow` (measured on the shell's own width, so it works inside
 * any container), the sidebar becomes a sliding drawer built with the theme's
 * own <Sheet placement="start">, and the aside a drawer from the end.
 * Masthead shows its menu button when the sidebar is a drawer.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { Sheet } from './components';
import { LayoutRegion } from './layout-context';

export type ShellBreakpoint = 'sm' | 'md' | 'lg' | 'xl';
const breakpointPx: Record<ShellBreakpoint, number> = { sm: 640, md: 900, lg: 1100, xl: 1320 };
const sidebarFallback = { sm: '200px', md: '256px', lg: '320px' } as const;
const asideFallback = { sm: '280px', md: '340px', lg: '420px' } as const;

export interface AppShellProps {
  /** Main content. */
  children: ReactNode;
  /** Top bar, usually a <Masthead>. Stays at the top while the content scrolls. */
  header?: ReactNode;
  /** Left navigation, usually a <Sidebar>. Becomes a sliding drawer on narrow screens. */
  sidebar?: ReactNode;
  /** Right panel (details, inspector, chat). Becomes a drawer from the end on narrow screens. */
  aside?: ReactNode;
  /** Bottom content, usually a <Footer>. */
  footer?: ReactNode;
  /**
   * Bottom navigation, usually a <TabBar>. Pinned to the bottom of the shell while the
   * content scrolls above it. Hidden while the on-screen keyboard is open. Bottom toasts
   * move up to sit above it. TabBar pads itself for the iPhone home bar when the page's
   * viewport meta has `viewport-fit=cover`.
   */
  bottomNav?: ReactNode;
  /**
   * 'narrow': show `bottomNav` only below `collapseBelow` (phones), where the sidebar is a
   * drawer. 'always': show it at every width. Default 'narrow'.
   */
  bottomNavVisibility?: 'narrow' | 'always';
  /**
   * Shell width below which the sidebar and aside turn into drawers. Measured on
   * the shell itself, not the window. Default 'md'.
   */
  collapseBelow?: ShellBreakpoint;
  /** Sidebar visible. In drawer mode this is the drawer's open state. */
  sidebarOpen?: boolean;
  /** Initial sidebar state when uncontrolled. Default true (inline); drawers start closed. */
  defaultSidebarOpen?: boolean;
  /** Called when the sidebar opens or closes. */
  onSidebarOpenChange?: (open: boolean) => void;
  /** Aside visible. In drawer mode this is the drawer's open state. */
  asideOpen?: boolean;
  /** Initial aside state when uncontrolled. Default true. */
  defaultAsideOpen?: boolean;
  /** Called when the aside opens or closes. */
  onAsideOpenChange?: (open: boolean) => void;
  /** Sidebar width step (theme variable). Default 'md'. */
  sidebarWidth?: 'sm' | 'md' | 'lg';
  /** Aside width step (theme variable). Default 'md'. */
  asideWidth?: 'sm' | 'md' | 'lg';
  /**
   * 'content': the footer scrolls with the main content, under it (app pages).
   * 'page': the footer spans the full width under the sidebar too (sites, docs).
   * Default 'content'.
   */
  footerPlacement?: 'content' | 'page';
  /**
   * 'viewport': the shell fills the screen (100dvh) and the regions scroll inside it.
   * 'parent': it fills its parent's height instead. Default 'viewport'.
   */
  fill?: 'viewport' | 'parent';
  /** Close the sidebar drawer when a link or item inside it is chosen. Default true. */
  closeDrawerOnSelect?: boolean;
  /** Title of the sidebar drawer (its accessible name). Default 'Navigation'. */
  sidebarLabel?: string;
  /** Title of the aside drawer (its accessible name). Default 'Details'. */
  asideLabel?: string;
  /** Text of the skip link that jumps to the main content. Default 'Skip to content'. */
  skipLinkLabel?: string;
}

export interface AppShellState {
  /** 'inline' on wide shells, 'drawer' below `collapseBelow`. */
  mode: 'inline' | 'drawer';
  hasSidebar: boolean;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  hasAside: boolean;
  asideOpen: boolean;
  setAsideOpen: (open: boolean) => void;
  toggleAside: () => void;
}

const ShellContext = createContext<AppShellState | null>(null);

/** The nearest AppShell's state, or null outside one. Masthead uses it for its menu button. */
export function useAppShell(): AppShellState | null {
  return useContext(ShellContext);
}

function useControllable(value: boolean | undefined, initial: boolean, onChange?: (v: boolean) => void) {
  const [inner, setInner] = useState(initial);
  const current = value ?? inner;
  const set = useCallback(
    (v: boolean) => {
      if (value === undefined) setInner(v);
      onChange?.(v);
    },
    [value, onChange],
  );
  return [current, set] as const;
}

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const selectTargets = 'a[href], [role="option"], [role="menuitem"], [role="link"], [data-ss-shell-close]';

export function AppShell({
  children,
  header,
  sidebar,
  aside,
  footer,
  bottomNav,
  bottomNavVisibility = 'narrow',
  collapseBelow = 'md',
  sidebarOpen,
  defaultSidebarOpen = true,
  onSidebarOpenChange,
  asideOpen,
  defaultAsideOpen = true,
  onAsideOpenChange,
  sidebarWidth = 'md',
  asideWidth = 'md',
  footerPlacement = 'content',
  fill = 'viewport',
  closeDrawerOnSelect = true,
  sidebarLabel = 'Navigation',
  asideLabel = 'Details',
  skipLinkLabel = 'Skip to content',
}: AppShellProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  // Wide by default: the server and first client render agree, then we measure.
  const [mode, setMode] = useState<'inline' | 'drawer'>('inline');
  useIsoLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = () => setMode(el.getBoundingClientRect().width < breakpointPx[collapseBelow] ? 'drawer' : 'inline');
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [collapseBelow]);

  // Inline and drawer keep separate open states: closing the drawer must not
  // collapse the inline sidebar after a resize, and drawers start closed.
  const [inlineSide, setInlineSide] = useControllable(mode === 'inline' ? sidebarOpen : undefined, defaultSidebarOpen, onSidebarOpenChange);
  const [drawerSide, setDrawerSide] = useControllable(mode === 'drawer' ? sidebarOpen : undefined, false, onSidebarOpenChange);
  const [inlineAside, setInlineAside] = useControllable(mode === 'inline' ? asideOpen : undefined, defaultAsideOpen, onAsideOpenChange);
  const [drawerAside, setDrawerAside] = useControllable(mode === 'drawer' ? asideOpen : undefined, false, onAsideOpenChange);

  const state = useMemo<AppShellState>(() => {
    const sOpen = mode === 'inline' ? inlineSide : drawerSide;
    const setS = mode === 'inline' ? setInlineSide : setDrawerSide;
    const aOpen = mode === 'inline' ? inlineAside : drawerAside;
    const setA = mode === 'inline' ? setInlineAside : setDrawerAside;
    return {
      mode,
      hasSidebar: !!sidebar,
      sidebarOpen: sOpen,
      setSidebarOpen: setS,
      toggleSidebar: () => setS(!sOpen),
      hasAside: !!aside,
      asideOpen: aOpen,
      setAsideOpen: setA,
      toggleAside: () => setA(!aOpen),
    };
  }, [mode, sidebar, aside, inlineSide, drawerSide, inlineAside, drawerAside, setInlineSide, setDrawerSide, setInlineAside, setDrawerAside]);

  const divider = 'var(--ss-shell-divider, var(--ss-border-width, 1px) solid var(--ss-border-color, color-mix(in srgb, currentColor 14%, transparent)))';
  const motion = 'var(--ss-shell-duration, 200ms) var(--ss-shell-easing, cubic-bezier(0.2, 0, 0, 1))';
  const sideW = `var(--ss-shell-sidebar-${sidebarWidth}, ${sidebarFallback[sidebarWidth]})`;
  const asideW = `var(--ss-shell-aside-${asideWidth}, ${asideFallback[asideWidth]})`;

  const panel = (side: 'start' | 'end', open: boolean, width: string, content: ReactNode, label: string): ReactNode => (
    <div
      data-ss-shell={side === 'start' ? 'sidebar' : 'aside'}
      data-open={open ? '' : undefined}
      aria-label={label}
      role={side === 'start' ? undefined : 'complementary'}
      // Slide by animating the width of an outer track; the inner panel keeps
      // its full width so its content never reflows while it moves.
      style={{
        flex: 'none',
        width: open ? width : '0px',
        overflow: 'hidden',
        transition: `width ${motion}`,
        [side === 'start' ? 'borderInlineEnd' : 'borderInlineStart']: open ? divider : 'none',
      }}
      inert={open ? undefined : true}
    >
      <div style={{ width, height: '100%', overflow: 'auto', boxSizing: 'border-box' }}>{content}</div>
    </div>
  );

  // Bottom nav: shown on narrow shells (or always), hidden while the on-screen keyboard
  // covers the bottom. Its height goes to --ss-bottom-inset on the theme root so bottom
  // toast regions (fixed to the viewport) sit above it.
  const bottomRef = useRef<HTMLDivElement>(null);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const showBottom = !!bottomNav && (bottomNavVisibility === 'always' || mode === 'drawer') && !keyboardOpen;
  useEffect(() => {
    const vv = typeof window === 'undefined' ? undefined : window.visualViewport;
    if (!bottomNav || !vv) return;
    // The visual viewport shrinks by the keyboard's height; 150px rules out browser toolbars.
    const check = () => setKeyboardOpen(window.innerHeight - vv.height > 150);
    check();
    vv.addEventListener('resize', check);
    return () => vv.removeEventListener('resize', check);
  }, [bottomNav]);
  useIsoLayoutEffect(() => {
    const bar = bottomRef.current;
    const themeRoot = rootRef.current?.closest<HTMLElement>('[data-ss-theme]');
    if (!showBottom || !bar || !themeRoot) return;
    const set = () => themeRoot.style.setProperty('--ss-bottom-inset', `${bar.getBoundingClientRect().height}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(bar);
    return () => {
      ro.disconnect();
      themeRoot.style.removeProperty('--ss-bottom-inset');
    };
  }, [showBottom]);

  const onDrawerClick = (e: React.MouseEvent) => {
    if (closeDrawerOnSelect && (e.target as Element).closest?.(selectTargets)) state.setSidebarOpen(false);
  };

  const footerEl = footer ? <div data-ss-shell="footer">{footer}</div> : null;
  const rootStyle: CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    height: fill === 'viewport' ? '100dvh' : '100%',
    minHeight: 0,
    overflow: 'hidden',
  };

  return (
    <ShellContext.Provider value={state}>
      <div ref={rootRef} data-ss-shell="root" data-ss-shell-mode={mode} style={rootStyle}>
        <a
          href="#ss-shell-main"
          data-ss-shell="skip"
          onClick={(e) => {
            e.preventDefault();
            mainRef.current?.focus();
          }}
        >
          {skipLinkLabel}
        </a>
        {header && (
          <div data-ss-shell="header" style={{ flex: 'none', position: 'relative', zIndex: 2 }}>
            {header}
          </div>
        )}
        <div data-ss-shell="body" style={{ flex: 1, minHeight: 0, display: 'flex' }}>
          {sidebar && mode === 'inline' && panel('start', state.sidebarOpen, sideW, sidebar, sidebarLabel)}
          <main
            id="ss-shell-main"
            ref={mainRef}
            tabIndex={-1}
            data-ss-shell="main"
            style={{ flex: 1, minWidth: 0, overflow: 'auto', outline: 'none', display: 'flex', flexDirection: 'column' }}
          >
            <div style={{ flex: 1 }}>{children}</div>
            {footerPlacement === 'content' && footerEl}
          </main>
          {aside && mode === 'inline' && panel('end', state.asideOpen, asideW, aside, asideLabel)}
        </div>
        {footerPlacement === 'page' && footerEl}
        {showBottom && (
          <div ref={bottomRef} data-ss-shell="bottom-nav" style={{ flex: 'none', position: 'relative', zIndex: 2 }}>
            {bottomNav}
          </div>
        )}

        {sidebar && mode === 'drawer' && (
          <Sheet placement="start" title={sidebarLabel} isOpen={state.sidebarOpen} onOpenChange={state.setSidebarOpen}>
            <LayoutRegion>
              <div onClickCapture={onDrawerClick}>{sidebar}</div>
            </LayoutRegion>
          </Sheet>
        )}
        {aside && mode === 'drawer' && (
          <Sheet placement="end" title={asideLabel} isOpen={state.asideOpen} onOpenChange={state.setAsideOpen}>
            <LayoutRegion>{aside}</LayoutRegion>
          </Sheet>
        )}
      </div>
    </ShellContext.Provider>
  );
}
