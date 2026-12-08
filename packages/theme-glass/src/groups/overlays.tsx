'use client';
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import {
  Autocomplete,
  Button as RACButton,
  Dialog as RACDialog,
  DialogTrigger,
  Header,
  Heading,
  Input,
  Menu as RACMenu,
  MenuItem,
  MenuSection,
  MenuTrigger,
  Modal,
  ModalOverlay,
  OverlayArrow,
  Popover as RACPopover,
  SearchField,
  Text,
  Tooltip as RACTooltip,
  TooltipTrigger,
  Keyboard,
  useFilter,
} from 'react-aria-components';
import type { Item, ThemeComponents } from '@shapeshift/core';
import { Icon, useThemeOptions } from '@shapeshift/core';
import { useGlass } from '../lib/glass';
import { usePlatform } from '../lib/platform';
import { PopoverArrow, SearchGlyph, XGlyph, cx, useOpenState } from '../lib/overlays-common';
import { MenuList, MenuPopover } from '../lib/overlays-menu';

// Apple: Dialog, Sheet, Popover, Tooltip, Menu, ContextMenu, CommandPalette.
// Styles for this group live in ../styles/overlays.css (sources are cited there).
// Every floating surface gets useGlass, so frosted and liquid both work. Platform
// structure (alert vs NSAlert, page sheet vs window sheet) branches on usePlatform():
// overlays only render after a gesture, so there is no hydration flash.

/* ------------------------------------------------------------------ Dialog */
type Action = { label: string; onPress?: (close: () => void) => void; tone?: 'accent' | 'critical' };

const run = (a: Action, close: () => void) => (a.onPress ? a.onPress(close) : close());

const Dialog: ThemeComponents['Dialog'] = ({
  trigger,
  title,
  description,
  icon,
  children,
  primaryAction,
  secondaryAction,
  role = 'dialog',
  size = 'sm',
  isOpen,
  onOpenChange,
}) => {
  const ios = usePlatform() === 'ios';
  const page = size === 'lg' || size === 'fullscreen';
  const variant = page ? (ios ? 'page' : 'msheet') : ios ? 'alert' : 'nsalert';
  const g = useGlass({
    material: variant === 'alert' ? 'thick' : 'chrome',
    radius: variant === 'alert' ? 14 : variant === 'page' ? (size === 'fullscreen' ? 0 : 10) : 10,
  });
  const isAlert = role === 'alertdialog';
  const noActions = !primaryAction && !secondaryAction;
  const primary: Action | undefined = primaryAction ?? (noActions ? { label: 'OK' } : undefined);

  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={onOpenChange}>
      {trigger}
      <ModalOverlay
        isDismissable={!isAlert}
        isKeyboardDismissDisabled={isAlert}
        className={cx('glass-ov', `glass-ov--${variant}`, ios && 'glass-ov--ios', variant === 'page' && 'glass-ov--large')}
      >
        <Modal
          ref={g.ref}
          style={g.style}
          className={cx(g.className, 'glass-dialog', `glass-dialog--${variant}`, `glass-dialog--${size}`, !!children && 'glass-dialog--content')}
        >
          <RACDialog role={role} className="glass-dialog__root">
            {({ close }) => {
              const sideBySide =
                !!primary && !!secondaryAction && primary.label.length <= 12 && secondaryAction.label.length <= 12;
              const btn = (a: Action, strong: boolean, key: string) => (
                <RACButton
                  key={key}
                  className={cx('glass-dialog__btn', strong && 'is-preferred', a.tone === 'critical' && 'is-critical')}
                  onPress={() => run(a, close)}
                >
                  {a.label}
                </RACButton>
              );
              const head = (
                <>
                  {icon && variant === 'alert' && (
                    <div className="glass-dialog__icon" aria-hidden>
                      {icon}
                    </div>
                  )}
                  <Heading slot="title" className="glass-dialog__title">
                    {title}
                  </Heading>
                  {description && <p className="glass-dialog__desc">{description}</p>}
                </>
              );
              if (variant === 'alert') {
                return (
                  <>
                    <div className="glass-dialog__content">
                      {head}
                      {children && <div className="glass-dialog__extra">{children}</div>}
                    </div>
                    <div className={cx('glass-dialog__actions', sideBySide && 'is-row')}>
                      {sideBySide
                        ? [btn(secondaryAction!, false, 's'), btn(primary!, true, 'p')]
                        : [primary && btn(primary, true, 'p'), secondaryAction && btn(secondaryAction, false, 's')]}
                    </div>
                  </>
                );
              }
              if (variant === 'page') {
                return (
                  <>
                    <div className="glass-dialog__nav">
                      <div className="glass-dialog__nav-start">{secondaryAction && btn(secondaryAction, false, 's')}</div>
                      <Heading slot="title" className="glass-dialog__title">
                        {title}
                      </Heading>
                      <div className="glass-dialog__nav-end">{primary && btn(primary, true, 'p')}</div>
                    </div>
                    <div className="glass-dialog__scroll">
                      {icon && (
                        <div className="glass-dialog__icon" aria-hidden>
                          {icon}
                        </div>
                      )}
                      {description && <p className="glass-dialog__desc">{description}</p>}
                      {children}
                    </div>
                  </>
                );
              }
              // macOS: NSAlert (icon left, text, buttons bottom-right) and the window sheet share one layout.
              return (
                <div className="glass-dialog__mac">
                  <AppIcon badge={icon} />
                  <div className="glass-dialog__mac-text">
                    <Heading slot="title" className="glass-dialog__title">
                      {title}
                    </Heading>
                    {description && <p className="glass-dialog__desc">{description}</p>}
                    {children && <div className="glass-dialog__extra">{children}</div>}
                  </div>
                  <div className="glass-dialog__actions">
                    {secondaryAction && (
                      <RACButton className="glass-button glass-button--secondary glass-button--md" onPress={() => run(secondaryAction, close)}>
                        <span className="glass-button__label">{secondaryAction.label}</span>
                      </RACButton>
                    )}
                    {primary && (
                      <RACButton
                        className={cx('glass-button glass-button--primary glass-button--md', primary.tone === 'critical' && 'glass-button--critical')}
                        onPress={() => run(primary, close)}
                      >
                        <span className="glass-button__label">{primary.label}</span>
                      </RACButton>
                    )}
                  </div>
                </div>
              );
            }}
          </RACDialog>
        </Modal>
      </ModalOverlay>
    </DialogTrigger>
  );
};

/** NSAlert shows the app icon (64pt) and, for caution alerts, a small badge. We draw a generic app tile. */
function AppIcon({ badge }: { badge?: React.ReactNode }) {
  return (
    <div className="glass-dialog__appicon" aria-hidden>
      <div className="glass-dialog__appicon-tile gl-squircle">
        <svg viewBox="0 0 24 24" width="62%" height="62%" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3.5l7.5 4.2v8.6L12 20.5l-7.5-4.2V7.7zM4.8 7.9L12 12l7.2-4.1M12 12v8" />
        </svg>
      </div>
      {badge && <div className="glass-dialog__appicon-badge">{badge}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------- Sheet */
const Sheet: ThemeComponents['Sheet'] = ({
  trigger,
  title,
  children,
  placement = 'bottom',
  detents,
  showHandle,
  isOpen,
  onOpenChange,
}) => {
  const ios = usePlatform() === 'ios';
  const [open, setOpen] = useOpenState(isOpen, onOpenChange);
  const side = placement !== 'bottom';
  const kind = side ? 'side' : ios ? 'ios' : 'mac';
  const g = useGlass({ material: kind === 'mac' ? 'chrome' : 'thick', radius: side ? (ios ? 22 : 12) : 10 });

  // Detents (iOS bottom sheet): heights as viewport fractions, snapped by dragging the grabber.
  const stops = useMemo(() => (kind === 'ios' && detents?.length ? [...detents].sort((a, b) => a - b) : []), [kind, detents]);
  const [idx, setIdx] = useState(0);
  const [dy, setDy] = useState<number | null>(null);
  const drag = useRef({ y0: 0, last: 0, t: 0, v: 0, moved: false });
  useEffect(() => {
    if (open) setIdx(0);
  }, [open]);

  const vh = typeof window === 'undefined' ? 800 : window.innerHeight;
  const curPx = stops.length ? stops[Math.min(idx, stops.length - 1)] * vh : 0;
  const maxPx = stops.length ? stops[stops.length - 1] * vh : 0;

  const onDown = (e: ReactPointerEvent<HTMLElement>) => {
    if (kind !== 'ios' || (e.target as HTMLElement).closest('.glass-close')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { y0: e.clientY, last: e.clientY, t: e.timeStamp, v: 0, moved: false };
    setDy(0);
  };
  const onMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (dy === null) return;
    const d = drag.current;
    const dt = Math.max(1, e.timeStamp - d.t);
    d.v = (e.clientY - d.last) / dt;
    d.last = e.clientY;
    d.t = e.timeStamp;
    if (Math.abs(e.clientY - d.y0) > 3) d.moved = true;
    setDy(e.clientY - d.y0);
  };
  const onUp = () => {
    if (dy === null) return;
    const d = drag.current;
    setDy(null);
    if (!d.moved) {
      // A tap on the grabber steps to the next detent (keyboard users get the same via the button).
      if (stops.length > 1) setIdx((i) => (i + 1) % stops.length);
      return;
    }
    if (stops.length) {
      const h = Math.min(maxPx, Math.max(0, curPx - dy));
      const proj = h - d.v * 180;
      const cands = [0, ...stops.map((s) => s * vh)];
      const best = cands.reduce((a, b) => (Math.abs(b - proj) < Math.abs(a - proj) ? b : a));
      if (best === 0) setOpen(false);
      else setIdx(stops.findIndex((s) => s * vh === best));
    } else if (dy + d.v * 180 > 110) {
      setOpen(false);
    }
  };

  const dragging = dy !== null && drag.current.moved;
  const style: CSSProperties = { ...g.style };
  if (stops.length) {
    style.height = dragging ? Math.min(maxPx, Math.max(0, curPx - (dy ?? 0))) : `${stops[Math.min(idx, stops.length - 1)] * 100}dvh`;
  } else if (dragging && (dy ?? 0) > 0) {
    style.transform = `translateY(${dy}px)`;
  }
  const large = kind === 'ios' && stops.length > 0 && stops[Math.min(idx, stops.length - 1)] >= 0.85;
  const grabber = kind === 'ios' && (showHandle ?? true);
  const showClose = kind !== 'mac';

  return (
    <DialogTrigger isOpen={open} onOpenChange={setOpen}>
      {trigger}
      <ModalOverlay
        isDismissable
        className={cx('glass-ov glass-ov--sheet', `glass-ov--sheet-${kind}`, side && `glass-ov--${placement}`, ios && 'glass-ov--ios', large && 'glass-ov--large')}
      >
        <Modal
          ref={g.ref}
          style={style}
          className={cx(
            g.className,
            'glass-sheet',
            `glass-sheet--${kind}`,
            side && `glass-sheet--${placement}`,
            stops.length > 0 && 'glass-sheet--detents',
            dragging && 'is-dragging',
          )}
        >
          <RACDialog className="glass-sheet__root" aria-label={title ? undefined : 'Sheet'}>
            <div className="glass-sheet__head" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
              {grabber &&
                (stops.length > 1 ? (
                  <button type="button" className="glass-sheet__grab" aria-label="Resize sheet" onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setIdx((i) => (i + 1) % stops.length); } }} />
                ) : (
                  <span className="glass-sheet__grab" aria-hidden />
                ))}
              {(title || showClose) && (
                <div className="glass-sheet__bar">
                  {title ? (
                    <Heading slot="title" className="glass-sheet__title">
                      {title}
                    </Heading>
                  ) : (
                    <span />
                  )}
                  {showClose && (
                    <RACButton slot="close" className="glass-close" aria-label="Close">
                      <XGlyph />
                    </RACButton>
                  )}
                </div>
              )}
            </div>
            <div className="glass-sheet__body">{children}</div>
          </RACDialog>
        </Modal>
      </ModalOverlay>
    </DialogTrigger>
  );
};

/* ----------------------------------------------------------------- Popover */
const Popover: ThemeComponents['Popover'] = ({ trigger, children, title, placement = 'bottom', showArrow }) => {
  const ios = usePlatform() === 'ios';
  const g = useGlass({ material: ios ? 'regular' : 'thick', radius: ios ? 14 : 10 });
  const { glass } = useThemeOptions();
  // NSPopover and frosted UIPopover point at their anchor. iOS 26 Liquid Glass popovers have no arrow
  // (a separate triangle cannot refract with the body), so liquid mode drops it.
  const arrow = showArrow !== false && glass !== 'liquid';
  const dialog = (
    <RACDialog className="glass-popover__body" aria-label={title ? undefined : 'Popover'}>
      {title && (
        <Heading slot="title" className="glass-popover__title">
          {title}
        </Heading>
      )}
      {children}
    </RACDialog>
  );
  return (
    <DialogTrigger>
      {trigger}
      <RACPopover
        ref={arrow ? undefined : g.ref}
        style={arrow ? undefined : g.style}
        className={cx(!arrow && g.className, 'glass-popover', ios ? 'glass-popover--ios' : 'glass-popover--mac')}
        placement={placement}
        offset={arrow ? 12 : 8}
      >
        {arrow && (
          <OverlayArrow className="glass-popover__arrow-wrap">
            <PopoverArrow material={ios ? 'regular' : 'thick'} />
          </OverlayArrow>
        )}
        {arrow ? <div ref={g.ref} style={g.style} className={cx(g.className, 'glass-popover__surface')}>{dialog}</div> : dialog}
      </RACPopover>
    </DialogTrigger>
  );
};

/* ----------------------------------------------------------------- Tooltip */
// macOS help tag; iOS has no tooltip, so it uses the same style.
const Tooltip: ThemeComponents['Tooltip'] = ({ children, content, title, action, placement = 'bottom' }) => {
  const g = useGlass({
    material: 'thick',
    radius: 5,
    tint: 'light-dark(rgb(255 252 222 / 0.55), rgb(70 70 74 / 0.3))',
  });
  // The action is a RAC button inside the tooltip; it would swallow the trigger's FocusableContext ref and
  // become the positioning anchor (tooltip lands at the viewport corner). An explicit anchor avoids that.
  const anchor = useRef<HTMLSpanElement>(null);
  return (
    <TooltipTrigger delay={700} closeDelay={80}>
      {action ? <span ref={anchor} className="glass-tooltip-anchor">{children}</span> : children}
      <RACTooltip triggerRef={action ? anchor : undefined} ref={g.ref} style={g.style} className={cx(g.className, 'glass-tooltip', (title || action) && 'glass-tooltip--rich')} placement={placement} offset={6}>
        {title && <div className="glass-tooltip__title">{title}</div>}
        <div>{content}</div>
        {action && (
          <RACButton className="glass-tooltip__action" onPress={action.onPress}>
            {action.label}
          </RACButton>
        )}
      </RACTooltip>
    </TooltipTrigger>
  );
};

/* -------------------------------------------------------------------- Menu */
const Menu: ThemeComponents['Menu'] = ({ trigger, items, onAction, selectionMode, selectedKeys, onSelectionChange, placement = 'bottom start' }) => (
  <MenuTrigger>
    {trigger}
    <MenuPopover placement={placement}>
      <MenuList
        items={items}
        onAction={onAction}
        selectionMode={selectionMode}
        selectedKeys={selectedKeys}
        onSelectionChange={onSelectionChange}
      />
    </MenuPopover>
  </MenuTrigger>
);

/* ------------------------------------------------------------- ContextMenu */
// macOS: right-click (or the Menu key). iOS: a long press opens the same platter (no preview).
const ContextMenu: ThemeComponents['ContextMenu'] = ({ children, items, onAction }) => {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const anchor = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const start = useRef<{ x: number; y: number } | null>(null);
  const clear = () => {
    clearTimeout(timer.current);
    start.current = null;
  };
  useEffect(() => clear, []);

  return (
    <div
      style={{ display: 'contents' }}
      onContextMenu={(e) => {
        e.preventDefault();
        const r = (e.currentTarget.firstElementChild as HTMLElement | null)?.getBoundingClientRect();
        // The keyboard Menu key reports 0,0: anchor to the content instead.
        setPos(e.clientX === 0 && e.clientY === 0 && r ? { x: r.left + 12, y: r.top + 12 } : { x: e.clientX, y: e.clientY });
      }}
      onPointerDown={(e) => {
        if (e.pointerType !== 'touch') return;
        const p = { x: e.clientX, y: e.clientY };
        start.current = p;
        timer.current = setTimeout(() => setPos(p), 450);
      }}
      onPointerMove={(e) => {
        const s = start.current;
        if (s && Math.hypot(e.clientX - s.x, e.clientY - s.y) > 8) clear();
      }}
      onPointerUp={clear}
      onPointerCancel={clear}
    >
      {children}
      <span ref={anchor} aria-hidden style={{ position: 'fixed', left: pos?.x ?? 0, top: pos?.y ?? 0, width: 0, height: 0, pointerEvents: 'none' }} />
      <MenuPopover triggerRef={anchor} isOpen={!!pos} onOpenChange={(o) => !o && setPos(null)} placement="bottom start" offset={2}>
        <MenuList items={items} onAction={onAction} onClose={() => setPos(null)} aria-label="Context menu" />
      </MenuPopover>
    </div>
  );
};

/* ---------------------------------------------------------- CommandPalette */
// Spotlight: a large glass capsule field with a results platter below it.
const CommandPalette: ThemeComponents['CommandPalette'] = ({
  isOpen,
  onOpenChange,
  bindShortcut = true,
  placeholder = 'Search',
  items,
  onAction,
}) => {
  const [open, setOpen] = useOpenState(isOpen, onOpenChange);
  const openRef = useRef(open);
  openRef.current = open;
  useEffect(() => {
    if (!bindShortcut) return;
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(!openRef.current);
      }
    };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [bindShortcut, setOpen]);

  const ios = usePlatform() === 'ios';
  const field = useGlass({ material: 'thick', radius: 'capsule' });
  const list = useGlass({ material: 'thick', radius: ios ? 22 : 16 });
  const { contains } = useFilter({ sensitivity: 'base' });
  const filter = useCallback((text: string, input: string) => contains(text, input), [contains]);

  const row = (item: Item) => (
    <MenuItem key={item.id} id={item.id} textValue={item.label} isDisabled={item.isDisabled} className={cx('glass-cmd__item', item.isDestructive && 'is-destructive')}>
      <span className="glass-cmd__tile" aria-hidden>
        {item.icon ?? <Icon name="search" />}
      </span>
      <span className="glass-cmd__text">
        <Text slot="label" className="glass-cmd__label">
          {item.label}
        </Text>
        {item.description && (
          <Text slot="description" className="glass-cmd__desc">
            {item.description}
          </Text>
        )}
      </span>
      {item.shortcut && <Keyboard className="glass-cmd__kbd">{item.shortcut}</Keyboard>}
    </MenuItem>
  );

  const sectioned = items.some((i) => i.children?.length);
  return (
    <ModalOverlay isOpen={open} onOpenChange={setOpen} isDismissable className="glass-ov glass-ov--cmd">
      <Modal className="glass-cmd">
        <RACDialog aria-label="Command palette" className="glass-cmd__dialog">
          <Autocomplete filter={filter}>
            <div ref={field.ref} className={cx(field.className, 'glass-cmd__field-wrap')} style={field.style}>
              <SearchField autoFocus aria-label={placeholder} className="glass-cmd__field">
                {({ isEmpty }) => (
                  <>
                    <span className="glass-cmd__glyph" aria-hidden>
                      <SearchGlyph />
                    </span>
                    <Input className="glass-cmd__input" placeholder={placeholder} />
                    {!isEmpty && (
                      <RACButton className="glass-cmd__clear" aria-label="Clear">
                        <XGlyph />
                      </RACButton>
                    )}
                  </>
                )}
              </SearchField>
            </div>
            <div ref={list.ref} className={cx(list.className, 'glass-cmd__list')} style={list.style}>
              <RACMenu
                className="glass-cmd__menu"
                aria-label="Commands"
                onAction={(k) => {
                  onAction?.(k as string | number);
                  setOpen(false);
                }}
                renderEmptyState={() => <div className="glass-cmd__empty">No Results</div>}
              >
                {sectioned
                  ? items.map((s) =>
                      s.children?.length ? (
                        <MenuSection key={s.id} className="glass-cmd__section">
                          <Header className="glass-cmd__header">{s.label}</Header>
                          {s.children.map(row)}
                        </MenuSection>
                      ) : (
                        row(s)
                      ),
                    )
                  : items.map(row)}
              </RACMenu>
            </div>
          </Autocomplete>
        </RACDialog>
      </Modal>
    </ModalOverlay>
  );
};

export const overlays: Partial<ThemeComponents> = { Dialog, Sheet, Popover, Tooltip, Menu, ContextMenu, CommandPalette };
