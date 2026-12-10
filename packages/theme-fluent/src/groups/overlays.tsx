'use client';
import { useEffect, useRef, useState } from 'react';
import {
  Autocomplete,
  Button as RButton,
  Dialog as RDialog,
  DialogTrigger,
  Heading,
  Input,
  Menu,
  MenuSection,
  MenuTrigger,
  Modal,
  ModalOverlay,
  OverlayArrow,
  Popover as RPopover,
  SearchField,
  Sheet as RSheet,
  SheetBackdrop,
  SheetContent,
  SheetOverlay,
  SheetTrigger,
  Tooltip as RTooltip,
  TooltipTrigger,
  useFilter,
  type Key,
} from 'react-aria-components';
import { useLongPress } from 'react-aria';
import type { ThemeComponents } from '@shiftshape/core';
import { icons } from '../icons';
import { DismissButton, FButton, GroupHeader, MenuRows } from '../lib/overlays-parts';

// Fluent 2: Dialog, Sheet, Popover, Tooltip, Menu, ContextMenu, CommandPalette. Styles in ../styles/overlays.css
// (every number there names the react-components hook it comes from).

const SearchIcon = icons.search!;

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
  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={onOpenChange}>
      {trigger}
      <ModalOverlay className="fluent-backdrop" isDismissable={!isAlert} isKeyboardDismissDisabled={isAlert}>
        <Modal className={`fluent-dialog fluent-dialog--${size}`}>
          <RDialog role={role} className="fluent-dialog__surface">
            {({ close }) => {
              const run = (a?: { onPress?: (close: () => void) => void }) => () => (a?.onPress ? a.onPress(close) : close());
              return (
                <div className="fluent-dialog__body">
                  <div className="fluent-dialog__title-row">
                    {icon && (
                      <span className="fluent-dialog__icon fluent-icon" aria-hidden>
                        {icon}
                      </span>
                    )}
                    <Heading slot="title" className="fluent-dialog__title">
                      {title}
                    </Heading>
                    {!isAlert && <DismissButton onPress={close} />}
                  </div>
                  {(description || children) && (
                    <div className="fluent-dialog__content">
                      {description && <p className="fluent-dialog__description">{description}</p>}
                      {children}
                    </div>
                  )}
                  {(primaryAction || secondaryAction) && (
                    <div className="fluent-dialog__actions">
                      {secondaryAction && <FButton onPress={run(secondaryAction)}>{secondaryAction.label}</FButton>}
                      {primaryAction && (
                        <FButton appearance="primary" tone={primaryAction.tone} onPress={run(primaryAction)} autoFocus={isAlert}>
                          {primaryAction.label}
                        </FButton>
                      )}
                    </div>
                  )}
                </div>
              );
            }}
          </RDialog>
        </Modal>
      </ModalOverlay>
    </DialogTrigger>
  );
};

/* ------------------------------------------------------------------- Sheet */

/*
 * Fluent Drawer (overlay). Start/end are side drawers; Fluent has no bottom drawer, so 'bottom' is the same
 * surface with 8px top corners. Detents are fractions of the viewport (tallest = sheet height).
 * shortcut: the handle is decorative (RAC's swipe is the interaction); Escape dismisses, no keyboard resize.
 */
const Sheet: ThemeComponents['Sheet'] = ({ trigger, title, children, placement = 'end', detents, showHandle = false, isOpen, onOpenChange }) => {
  const side = placement !== 'bottom';
  const sorted = !side && detents?.length ? [...detents].filter((d) => d > 0 && d <= 1).sort((a, b) => a - b) : [];
  const max = sorted.length ? sorted[sorted.length - 1] : undefined;
  const snapPoints = max ? sorted.map((d) => `${Math.round((d / max) * 1000) / 10}%`) : undefined;
  return (
    <SheetTrigger isOpen={isOpen} onOpenChange={onOpenChange}>
      {trigger}
      <SheetOverlay className="fluent-sheet-overlay" position={placement} snapPoints={snapPoints}>
        <SheetBackdrop className="fluent-sheet-backdrop" swipeAnimation="fl-sheet-backdrop" />
        <RSheet className={`fluent-sheet fluent-sheet--${side ? 'side' : 'bottom'}`} style={max ? { height: `${max * 100}dvh` } : undefined}>
          <SheetContent className="fluent-sheet__content" aria-label={title ?? 'Sheet'}>
            {({ close }) => (
              <>
                {!side && showHandle && (
                  <div className="fluent-sheet__handle-area" aria-hidden>
                    <span className="fluent-sheet__handle" />
                  </div>
                )}
                <div className="fluent-sheet__header">
                  {title && (
                    <Heading slot="title" className="fluent-sheet__title">
                      {title}
                    </Heading>
                  )}
                  <DismissButton onPress={close} />
                </div>
                <div className="fluent-sheet__body">{children}</div>
              </>
            )}
          </SheetContent>
        </RSheet>
      </SheetOverlay>
    </SheetTrigger>
  );
};

/* ----------------------------------------------------------------- Popover */

const Popover: ThemeComponents['Popover'] = ({ trigger, children, title, placement = 'bottom', showArrow }) => (
  <DialogTrigger>
    {trigger}
    <RPopover className={`fluent-popover fluent-acrylic${showArrow ? ' fluent-popover--beak' : ''}`} placement={placement} offset={showArrow ? 10 : 4}>
      {showArrow && (
        <OverlayArrow className="fluent-popover__arrow">
          <svg width="12" height="6" viewBox="0 0 12 6" aria-hidden>
            <path d="M0 6 L4.6 1.4 Q6 0 7.4 1.4 L12 6 Z" />
          </svg>
        </OverlayArrow>
      )}
      <RDialog className="fluent-popover__dialog" aria-label={title ?? 'Popover'}>
        {title && (
          <Heading slot="title" className="fluent-popover__title">
            {title}
          </Heading>
        )}
        {children}
      </RDialog>
    </RPopover>
  </DialogTrigger>
);

/* ----------------------------------------------------------------- Tooltip */

/*
 * Fluent's Tooltip is plain text. A title or action (the contract's rich form) adds a semibold first line and
 * a link-style action. shortcut: the action is reachable by pointer (the tooltip stays open while hovered)
 * but not by keyboard, because RAC closes a tooltip when its trigger loses focus.
 */
const Tooltip: ThemeComponents['Tooltip'] = ({ children, content, title, action, placement = 'top' }) => {
  const rich = !!(title || action);
  // An action button inside the tooltip would take the trigger's FocusableContext ref and become the anchor.
  const anchor = useRef<HTMLSpanElement>(null);
  return (
    <TooltipTrigger delay={500} closeDelay={rich ? 250 : 0}>
      {action ? (
        <span ref={anchor} className="fluent-tooltip-anchor">
          {children}
        </span>
      ) : (
        children
      )}
      <RTooltip triggerRef={action ? anchor : undefined} className={`fluent-tooltip${rich ? ' fluent-tooltip--rich' : ''}`} placement={placement} offset={4}>
        {title && <span className="fluent-tooltip__title">{title}</span>}
        {content}
        {action && (
          <RButton className="fluent-tooltip__action" onPress={action.onPress}>
            {action.label}
          </RButton>
        )}
      </RTooltip>
    </TooltipTrigger>
  );
};

/* -------------------------------------------------------------------- Menu */

const Menu_: ThemeComponents['Menu'] = ({ trigger, items, onAction, selectionMode = 'none', selectedKeys, onSelectionChange, placement = 'bottom start' }) => (
  <MenuTrigger>
    {trigger}
    <RPopover className="fluent-menu-popover fluent-acrylic" placement={placement} offset={2}>
      <Menu className="fluent-menu" onAction={onAction} selectionMode={selectionMode} selectedKeys={selectedKeys} onSelectionChange={onSelectionChange}>
        <MenuRows items={items} onAction={onAction} />
      </Menu>
    </RPopover>
  </MenuTrigger>
);

/* ------------------------------------------------------------- ContextMenu */

/*
 * RAC has no context menu part: a MenuTrigger is driven open at the pointer, with a zero-size fixed button at
 * the click point as the anchor. Long-press for touch. shortcut: the anchor is outside the tab order;
 * keyboard users get the browser's own contextmenu key, which fires the same event.
 */
const ContextMenu: ThemeComponents['ContextMenu'] = ({ children, items, onAction }) => {
  const [open, setOpen] = useState(false);
  const [pt, setPt] = useState({ x: 0, y: 0 });
  const show = (x: number, y: number) => {
    setPt({ x, y });
    setOpen(true);
  };
  const { longPressProps } = useLongPress({ accessibilityDescription: 'Long press to open the context menu', onLongPress: (e) => show(e.x, e.y) });
  return (
    <div
      className="fluent-context-region"
      {...longPressProps}
      onContextMenu={(e) => {
        e.preventDefault();
        show(e.clientX, e.clientY);
      }}
    >
      {children}
      <MenuTrigger isOpen={open} onOpenChange={setOpen}>
        <RButton aria-hidden excludeFromTabOrder className="fluent-context-anchor" style={{ left: pt.x, top: pt.y }} />
        <RPopover className="fluent-menu-popover fluent-acrylic" placement="bottom start" offset={0}>
          <Menu className="fluent-menu" onAction={onAction}>
            <MenuRows items={items} onAction={onAction} />
          </Menu>
        </RPopover>
      </MenuTrigger>
    </div>
  );
};

/* ---------------------------------------------------------- CommandPalette */

/*
 * Fluent has no command palette. Built like the Windows 11 launcher (PowerToys Run / Command Palette): an
 * Acrylic XLarge-radius surface with a borderless search row on top and MenuItem rows below, shadow64.
 */
const CommandPalette: ThemeComponents['CommandPalette'] = ({ isOpen, onOpenChange, bindShortcut = true, placeholder = 'Search', items, onAction }) => {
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
    if (!bindShortcut) return undefined;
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
    <ModalOverlay className="fluent-backdrop fluent-backdrop--top" isOpen={open} onOpenChange={set} isDismissable>
      <Modal className="fluent-palette fluent-acrylic">
        <RDialog className="fluent-palette__dialog" aria-label={placeholder}>
          <Autocomplete filter={contains}>
            <SearchField className="fluent-palette__search" autoFocus aria-label={placeholder}>
              <span className="fluent-palette__search-icon fluent-icon" aria-hidden>
                <SearchIcon />
              </span>
              <Input className="fluent-palette__input" placeholder={placeholder} />
            </SearchField>
            <div className="fluent-palette__list">
              <Menu
                className="fluent-menu fluent-menu--palette"
                onAction={(k: Key) => {
                  onAction?.(k);
                  set(false);
                }}
                renderEmptyState={() => <div className="fluent-palette__empty">No results found</div>}
              >
                {flat.length > 0 && <MenuRows items={flat} dense />}
                {sections.map((s) => (
                  <MenuSection key={s.id} className="fluent-menu__section">
                    <GroupHeader>{s.label}</GroupHeader>
                    <MenuRows items={s.children!} dense />
                  </MenuSection>
                ))}
              </Menu>
            </div>
          </Autocomplete>
        </RDialog>
      </Modal>
    </ModalOverlay>
  );
};

export const overlays: Partial<ThemeComponents> = { Dialog, Sheet, Popover, Tooltip, Menu: Menu_, ContextMenu, CommandPalette };
