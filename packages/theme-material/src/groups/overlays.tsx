'use client';
import { useEffect, useRef, useState } from 'react';
import {
  Autocomplete,
  Button as RACButton,
  Dialog as RACDialog,
  DialogTrigger,
  Header,
  Heading,
  Input,
  Menu,
  MenuSection,
  MenuTrigger,
  Modal,
  ModalOverlay,
  OverlayArrow,
  Popover as RACPopover,
  SearchField,
  Sheet as RACSheet,
  SheetBackdrop,
  SheetContent,
  SheetOverlay,
  SheetTrigger,
  Tooltip as RACTooltip,
  TooltipTrigger,
  useFilter,
  type Key,
} from 'react-aria-components';
import { useLongPress } from 'react-aria';
import type { Item, ThemeComponents } from '@shiftshape/core';
import { Ripple } from '../lib/ripple';
import { CloseButton, MenuRows, TextButton } from '../lib/overlays-parts';
import { CloseIcon, SearchIcon } from '../icons';

// Material 3 Expressive: Dialog, Sheet, Popover, Tooltip, Menu, ContextMenu, CommandPalette.
// Styles for this group live in ../styles/overlays.css (values and sources are cited there).

/* ------------------------------------------------------------------ Dialog */

const Dialog: ThemeComponents['Dialog'] = ({
  trigger,
  title,
  description,
  icon,
  children,
  primaryAction,
  secondaryAction,
  role = 'dialog',
  size = 'md',
  isOpen,
  onOpenChange,
}) => {
  const isAlert = role === 'alertdialog';
  const full = size === 'fullscreen';
  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={onOpenChange}>
      {trigger}
      <ModalOverlay className="material-scrim" isDismissable={!isAlert} isKeyboardDismissDisabled={isAlert}>
        <Modal className={`material-dialog material-dialog--${size}`}>
          <RACDialog role={role} className={`material-dialog__surface${icon && !full ? ' material-dialog__surface--icon' : ''}`}>
            {({ close }) => {
              const run = (a?: { onPress?: (close: () => void) => void }) => () => (a?.onPress ? a.onPress(close) : close());
              if (full) {
                return (
                  <>
                    <div className="material-dialog__appbar">
                      <CloseButton onPress={run(secondaryAction)} label={secondaryAction?.label ?? 'Close'} />
                      <Heading slot="title" className="material-dialog__appbar-title">{title}</Heading>
                      {primaryAction && (
                        <TextButton tone={primaryAction.tone} onPress={run(primaryAction)}>
                          {primaryAction.label}
                        </TextButton>
                      )}
                    </div>
                    <div className="material-dialog__body">
                      {description && <p className="material-dialog__description">{description}</p>}
                      {children}
                    </div>
                  </>
                );
              }
              return (
                <>
                  {icon && <span className="material-dialog__icon" aria-hidden>{icon}</span>}
                  <Heading slot="title" className="material-dialog__title">{title}</Heading>
                  {(description || children) && (
                    <div className="material-dialog__body">
                      {description && <p className="material-dialog__description">{description}</p>}
                      {children}
                    </div>
                  )}
                  {(primaryAction || secondaryAction) && (
                    <div className="material-dialog__actions">
                      {secondaryAction && <TextButton onPress={run(secondaryAction)}>{secondaryAction.label}</TextButton>}
                      {primaryAction && (
                        <TextButton tone={primaryAction.tone} onPress={run(primaryAction)}>
                          {primaryAction.label}
                        </TextButton>
                      )}
                    </div>
                  )}
                </>
              );
            }}
          </RACDialog>
        </Modal>
      </ModalOverlay>
    </DialogTrigger>
  );
};

/* ------------------------------------------------------------------- Sheet */

/*
 * Built on RAC's Sheet (scroll-snap based swipe, snap points, Escape and outside press to dismiss).
 * Detents are fractions of the viewport: the sheet is as tall as the largest detent and the
 * snap points are each detent as a share of that height.
 * shortcut: the drag handle is decorative (RAC's swipe is the interaction); there is no
 * keyboard resize between detents, only Escape to dismiss.
 */
const Sheet: ThemeComponents['Sheet'] = ({
  trigger,
  title,
  children,
  placement = 'bottom',
  detents,
  showHandle = false,
  isOpen,
  onOpenChange,
}) => {
  const side = placement !== 'bottom';
  const sorted = !side && detents?.length ? [...detents].filter((d) => d > 0 && d <= 1).sort((a, b) => a - b) : [];
  const max = sorted.length ? sorted[sorted.length - 1] : undefined;
  const snapPoints = max ? sorted.map((d) => `${Math.round((d / max) * 1000) / 10}%`) : undefined;
  return (
    <SheetTrigger isOpen={isOpen} onOpenChange={onOpenChange}>
      {trigger}
      <SheetOverlay className="material-sheet-overlay" position={placement} snapPoints={snapPoints}>
        <SheetBackdrop className="material-sheet-scrim" swipeAnimation="md-sheet-scrim" />
        <RACSheet
          className={`material-sheet material-sheet--${side ? 'side' : 'bottom'}`}
          style={max ? { height: `${max * 100}dvh` } : undefined}
        >
          <SheetContent className="material-sheet__content" aria-label={title ?? 'Sheet'}>
            {({ close }) => (
              <>
                {!side && showHandle && (
                  <div className="material-sheet__handle-area" aria-hidden>
                    <span className="material-sheet__handle" />
                  </div>
                )}
                {side ? (
                  <div className="material-sheet__header">
                    {title && <Heading slot="title" className="material-sheet__title">{title}</Heading>}
                    <CloseButton onPress={close} />
                  </div>
                ) : (
                  title && <Heading slot="title" className="material-sheet__title material-sheet__title--bottom">{title}</Heading>
                )}
                <div className="material-sheet__body">{children}</div>
              </>
            )}
          </SheetContent>
        </RACSheet>
      </SheetOverlay>
    </SheetTrigger>
  );
};

/* ----------------------------------------------------------------- Popover */

const Popover: ThemeComponents['Popover'] = ({ trigger, children, title, placement = 'bottom', showArrow }) => (
  <DialogTrigger>
    {trigger}
    <RACPopover className="material-popover" placement={placement} offset={showArrow ? 10 : 8}>
      {showArrow && (
        <OverlayArrow className="material-popover__arrow">
          <svg width="16" height="8" viewBox="0 0 16 8" aria-hidden>
            <path d="M0 0 L8 8 L16 0 Z" />
          </svg>
        </OverlayArrow>
      )}
      <RACDialog className="material-popover__dialog" aria-label={title ?? 'Popover'}>
        {title && <Heading slot="title" className="material-popover__title">{title}</Heading>}
        {children}
      </RACDialog>
    </RACPopover>
  </DialogTrigger>
);

/* ----------------------------------------------------------------- Tooltip */

/*
 * shortcut: the rich tooltip's action is reachable by pointer (the tooltip stays open while
 * hovered) but not by keyboard, because RAC closes a tooltip when its trigger loses focus.
 */
const Tooltip: ThemeComponents['Tooltip'] = ({ children, content, title, action, placement = 'top' }) => {
  const rich = !!(title || action);
  // The action is a RAC button inside the tooltip; it would swallow the trigger's FocusableContext ref and
  // become the positioning anchor (tooltip lands at the viewport corner). An explicit anchor avoids that.
  const anchor = useRef<HTMLSpanElement>(null);
  return (
    <TooltipTrigger delay={500} closeDelay={rich ? 250 : 0}>
      {action ? <span ref={anchor} className="material-tooltip-anchor">{children}</span> : children}
      <RACTooltip triggerRef={action ? anchor : undefined} className={`material-tooltip ${rich ? 'material-tooltip--rich' : 'material-tooltip--plain'}`} placement={placement} offset={rich ? 8 : 4}>
        {rich ? (
          <>
            {title && <span className="material-tooltip__title">{title}</span>}
            <span className="material-tooltip__text">{content}</span>
            {action && (
              <span className="material-tooltip__actions">
                <TextButton onPress={action.onPress}>{action.label}</TextButton>
              </span>
            )}
          </>
        ) : (
          content
        )}
      </RACTooltip>
    </TooltipTrigger>
  );
};

/* -------------------------------------------------------------------- Menu */

const PLACEMENT = {
  'bottom start': 'bottom start',
  'bottom end': 'bottom end',
  'top start': 'top start',
  'top end': 'top end',
} as const;

const Menu_: ThemeComponents['Menu'] = ({
  trigger,
  items,
  onAction,
  selectionMode = 'none',
  selectedKeys,
  onSelectionChange,
  placement = 'bottom start',
}) => (
  <MenuTrigger>
    {trigger}
    <RACPopover className="material-menu-popover" placement={PLACEMENT[placement]} offset={4}>
      <Menu
        className="material-menu"
        onAction={onAction}
        selectionMode={selectionMode}
        selectedKeys={selectedKeys}
        onSelectionChange={onSelectionChange}
      >
        <MenuRows items={items} onAction={onAction} />
      </Menu>
    </RACPopover>
  </MenuTrigger>
);

/* ------------------------------------------------------------- ContextMenu */

/*
 * RAC has no context menu part, so a MenuTrigger is driven open at the pointer: a zero-size
 * fixed button at the click point is the popover's anchor. Long-press (touch) uses react-aria's
 * useLongPress. shortcut: the anchor button is excluded from the tab order; keyboard users reach
 * it through the browser's own contextmenu key, which fires the same event.
 */
const ContextMenu: ThemeComponents['ContextMenu'] = ({ children, items, onAction }) => {
  const [open, setOpen] = useState(false);
  const [pt, setPt] = useState({ x: 0, y: 0 });
  const show = (x: number, y: number) => {
    setPt({ x, y });
    setOpen(true);
  };
  const { longPressProps } = useLongPress({
    accessibilityDescription: 'Long press to open the context menu',
    onLongPress: (e) => show(e.x, e.y),
  });
  return (
    <div
      className="material-context-region"
      {...longPressProps}
      onContextMenu={(e) => {
        e.preventDefault();
        show(e.clientX, e.clientY);
      }}
    >
      {children}
      <MenuTrigger isOpen={open} onOpenChange={setOpen}>
        <RACButton
          aria-hidden
          excludeFromTabOrder
          className="material-context-anchor"
          style={{ left: pt.x, top: pt.y }}
        />
        <RACPopover className="material-menu-popover" placement="bottom start" offset={0}>
          <Menu
            className="material-menu"
            onAction={(k) => {
              onAction?.(k);
            }}
          >
            <MenuRows items={items} onAction={onAction} />
          </Menu>
        </RACPopover>
      </MenuTrigger>
    </div>
  );
};

/* ---------------------------------------------------------- CommandPalette */

/*
 * M3 "docked search view": a full-round search bar that opens into a list on the same surface.
 * Items with children become titled sections (Header + MenuSection); filtering is RAC Autocomplete.
 */
function PaletteItems({ items }: { items: Item[] }) {
  return <MenuRows items={items} />;
}

const CommandPalette: ThemeComponents['CommandPalette'] = ({
  isOpen,
  onOpenChange,
  bindShortcut = true,
  placeholder = 'Search',
  items,
  onAction,
}) => {
  const [inner, setInner] = useState(false);
  const open = isOpen ?? inner;
  const openRef = useRef(open);
  openRef.current = open;
  const set = (v: boolean) => {
    setInner(v);
    onOpenChange?.(v);
  };
  const setRef = useRef(set);
  setRef.current = set;
  useEffect(() => {
    if (!bindShortcut) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setRef.current(!openRef.current);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [bindShortcut]);

  const { contains } = useFilter({ sensitivity: 'base' });
  const sections = items.filter((i) => i.children?.length);
  const flat = items.filter((i) => !i.children?.length);

  return (
    <ModalOverlay className="material-scrim material-scrim--top" isOpen={open} onOpenChange={set} isDismissable>
      <Modal className="material-search-view">
        <RACDialog className="material-search-view__dialog" aria-label={placeholder}>
          <Autocomplete filter={contains}>
            <SearchField className="material-search-bar" autoFocus aria-label={placeholder}>
              <SearchIcon size={24} />
              <Input className="material-search-bar__input" placeholder={placeholder} />
              <RACButton className="material-search-bar__clear md-stateful" aria-label="Clear">
                <Ripple centered />
                <CloseIcon size={24} />
              </RACButton>
            </SearchField>
            <div className="material-search-view__list">
              <Menu
                className="material-menu material-menu--docked"
                onAction={(k: Key) => {
                  onAction?.(k);
                  set(false);
                }}
                renderEmptyState={() => <div className="material-search-view__empty">No results</div>}
              >
                {flat.length > 0 && <PaletteItems items={flat} />}
                {sections.map((s) => (
                  <MenuSection key={s.id} className="material-menu__section">
                    <Header className="material-menu__section-title">{s.label}</Header>
                    <PaletteItems items={s.children!} />
                  </MenuSection>
                ))}
              </Menu>
            </div>
          </Autocomplete>
        </RACDialog>
      </Modal>
    </ModalOverlay>
  );
};

export const overlays: Partial<ThemeComponents> = {
  Dialog,
  Sheet,
  Popover,
  Tooltip,
  Menu: Menu_,
  ContextMenu,
  CommandPalette,
};
