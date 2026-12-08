'use client';
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  Autocomplete,
  Button as RButton,
  Dialog as RDialog,
  DialogTrigger,
  Header,
  Heading,
  Input,
  Menu as RMenu,
  MenuItem,
  MenuSection,
  MenuTrigger,
  Modal,
  ModalOverlay,
  OverlayArrow,
  Popover as RPopover,
  SearchField,
  Tooltip as RTooltip,
  TooltipTrigger,
  useFilter,
  type Selection,
} from 'react-aria-components';
import {
  Icon,
  LayoutRegion,
  type CommandPaletteProps,
  type ContextMenuProps,
  type DialogProps,
  type Item,
  type Key,
  type MenuProps,
  type PopoverProps,
  type SheetProps,
  type ThemeComponents,
  type TooltipProps,
} from '@shapeshift/core';
import { cx } from '../lib/parts';
import { ItemBody, Kbd, renderMenuItems } from '../lib/overlays-menu';

// Carbon: Dialog (Modal), Sheet (side panel / Tearsheet-like), Popover (Popover + Toggletip), Tooltip,
// Menu (OverflowMenu / Menu), ContextMenu, CommandPalette. Styles in ../styles/overlays.css.

/* ------------------------------------------------------------------ Dialog */

/**
 * Carbon Modal. No actions = passive modal (header + content, close icon). With actions = transactional:
 * a 64px footer whose buttons share the width (secondary left, primary right). A critical primary
 * action = danger modal. Carbon sizes: xs/sm/md/lg; the contract's `sm` becomes xs for an alertdialog
 * (Carbon's confirmation size), otherwise sm.
 */
function Dialog({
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
}: DialogProps) {
  const isAlert = role === 'alertdialog';
  const critical = primaryAction?.tone === 'critical';
  const carbonSize = size === 'sm' && isAlert ? 'xs' : size;
  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={onOpenChange}>
      {trigger}
      <ModalOverlay className="carbon-scrim" isDismissable={!isAlert} isKeyboardDismissDisabled={isAlert}>
        <Modal className={cx('carbon-modal', `carbon-modal--${carbonSize}`, critical && 'carbon-modal--danger')}>
          <RDialog role={role} className="carbon-modal__dialog" data-cds-layer="1">
            {({ close }) => (
              <>
                <div className="carbon-modal__header">
                  <Heading slot="title" className="carbon-modal__title">
                    {icon && <span className="carbon-modal__icon">{icon}</span>}
                    {title}
                  </Heading>
                </div>
                {!isAlert && (
                  <RButton slot="close" className="carbon-modal__close" aria-label="Close">
                    <Icon name="close" size={20} />
                  </RButton>
                )}
                <div className="carbon-modal__content">
                  {description && <p className="carbon-modal__text">{description}</p>}
                  {children}
                </div>
                {(primaryAction || secondaryAction) && (
                  <div className="carbon-modal__footer">
                    {secondaryAction && (
                      <RButton
                        className="carbon-btn carbon-btn--secondary carbon-modal__btn"
                        onPress={() => (secondaryAction.onPress ? secondaryAction.onPress(close) : close())}
                      >
                        {secondaryAction.label}
                      </RButton>
                    )}
                    {primaryAction && (
                      <RButton
                        className={cx('carbon-btn carbon-modal__btn', critical ? 'carbon-btn--danger' : 'carbon-btn--primary')}
                        onPress={() => (primaryAction.onPress ? primaryAction.onPress(close) : close())}
                      >
                        {primaryAction.label}
                      </RButton>
                    )}
                  </div>
                )}
              </>
            )}
          </RDialog>
        </Modal>
      </ModalOverlay>
    </DialogTrigger>
  );
}

/* ------------------------------------------------------------------- Sheet */

// shortcut: no drag-to-snap. Detents only bound the bottom sheet's height (smallest = min, largest = max). Carbon has no bottom sheet.
function Sheet({ trigger, title, children, placement = 'end', detents, showHandle, isOpen, onOpenChange }: SheetProps) {
  const bounds =
    placement === 'bottom' && detents?.length
      ? ({ '--sheet-min': `${Math.min(...detents) * 100}%`, '--sheet-max': `${Math.max(...detents) * 100}%` } as CSSProperties)
      : undefined;
  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={onOpenChange}>
      {trigger}
      <ModalOverlay className={cx('carbon-scrim', 'carbon-scrim--sheet', `carbon-scrim--${placement}`)} isDismissable>
        <Modal className={cx('carbon-sheet', `carbon-sheet--${placement}`)} style={bounds}>
          <RDialog className="carbon-sheet__dialog" data-cds-layer="1" aria-label={title ? undefined : 'Panel'}>
            {showHandle && placement === 'bottom' && <div className="carbon-sheet__handle" aria-hidden />}
            <div className="carbon-sheet__header">
              {title && (
                <Heading slot="title" className="carbon-sheet__title">
                  {title}
                </Heading>
              )}
            </div>
            <RButton slot="close" className="carbon-modal__close" aria-label="Close">
              <Icon name="close" size={20} />
            </RButton>
            <div className="carbon-sheet__body">{children}</div>
          </RDialog>
        </Modal>
      </ModalOverlay>
    </DialogTrigger>
  );
}

/* ----------------------------------------------------------------- Popover */

/** Carbon Popover content (as used by Toggletip): layer surface, 16px padding, caret, 2px 6px shadow. */
function Popover({ trigger, children, title, placement = 'bottom', showArrow }: PopoverProps) {
  return (
    <DialogTrigger>
      {trigger}
      <RPopover placement={placement} offset={showArrow ? 6 : 4} className={cx('carbon-popover', showArrow && 'carbon-popover--caret')}>
        {showArrow && <OverlayArrow className="carbon-caret" />}
        <RDialog className="carbon-popover__dialog" data-cds-layer="1" aria-label={title ? undefined : 'Popover'}>
          {title && (
            <Heading slot="title" className="carbon-popover__title">
              {title}
            </Heading>
          )}
          {children}
        </RDialog>
      </RPopover>
    </DialogTrigger>
  );
}

/* ----------------------------------------------------------------- Tooltip */

/** Carbon Tooltip: inverse background, caret, body-compact-01. Title/action make it Toggletip-like but still non-modal. */
function Tooltip({ children, content, title, action, placement = 'top' }: TooltipProps) {
  // The action is a RAC button inside the tooltip; an explicit anchor keeps it from becoming the positioning target.
  const anchor = useRef<HTMLSpanElement>(null);
  return (
    <TooltipTrigger delay={100} closeDelay={300}>
      {action ? <span ref={anchor} className="carbon-tooltip-anchor">{children}</span> : children}
      <RTooltip triggerRef={action ? anchor : undefined} placement={placement} offset={6} className="carbon-tooltip">
        <OverlayArrow className="carbon-caret" />
        {title && <strong className="carbon-tooltip__title">{title}</strong>}
        <span>{content}</span>
        {action && (
          <RButton className="carbon-tooltip__action" onPress={action.onPress}>
            {action.label}
          </RButton>
        )}
      </RTooltip>
    </TooltipTrigger>
  );
}

/* -------------------------------------------------------------------- Menu */

function Menu({ trigger, items, onAction, selectionMode = 'none', selectedKeys, onSelectionChange, placement = 'bottom start' }: MenuProps) {
  const selected = useMemo(() => (selectedKeys ? new Set<Key>(selectedKeys) : undefined), [selectedKeys]);
  return (
    <MenuTrigger>
      {trigger}
      <RPopover placement={placement} offset={0} className="carbon-menu-popover">
        <RMenu
          className="carbon-menu"
          onAction={(k) => onAction?.(k as Key)}
          selectionMode={selectionMode}
          selectedKeys={selected}
          onSelectionChange={(keys: Selection) => onSelectionChange?.(keys)}
        >
          {renderMenuItems(items, onAction, selectionMode !== 'none')}
        </RMenu>
      </RPopover>
    </MenuTrigger>
  );
}

/* ------------------------------------------------------------- ContextMenu */

// shortcut: opens on the `contextmenu` event (right-click, Shift+F10, Android long-press). iOS Safari has none; add a long-press handler if needed.
function ContextMenu({ children, items, onAction }: ContextMenuProps) {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  return (
    <div
      className="carbon-ctx"
      onContextMenu={(e) => {
        e.preventDefault();
        setAt({ x: e.clientX, y: e.clientY });
      }}
    >
      {children}
      <MenuTrigger isOpen={at !== null} onOpenChange={(o) => !o && setAt(null)}>
        <RButton
          className="carbon-ctx__anchor"
          aria-label="Context menu"
          excludeFromTabOrder
          style={at ? { left: at.x, top: at.y } : undefined}
        />
        <RPopover placement="bottom start" offset={0} className="carbon-menu-popover">
          <RMenu className="carbon-menu" autoFocus="first" onAction={(k) => onAction?.(k as Key)}>
            {renderMenuItems(items, onAction, false)}
          </RMenu>
        </RPopover>
      </MenuTrigger>
    </div>
  );
}

/* --------------------------------------------------------- CommandPalette */

/**
 * Carbon has no command palette. Built from Carbon parts: a Search (48px, field-02, bottom border,
 * 2px focus) on top of a ListBox-style list (40px rows, layer-hover, 2px focus inset) in a layer-01 panel.
 */
function CommandPalette({ isOpen, onOpenChange, bindShortcut = true, placeholder = 'Search commands', items, onAction }: CommandPaletteProps) {
  const [inner, setInner] = useState(false);
  const open = isOpen ?? inner;
  const openRef = useRef(open);
  openRef.current = open;
  const setOpen = (v: boolean) => {
    if (isOpen === undefined) setInner(v);
    onOpenChange?.(v);
  };
  const setOpenRef = useRef(setOpen);
  setOpenRef.current = setOpen;
  useEffect(() => {
    if (!bindShortcut) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpenRef.current(!openRef.current);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [bindShortcut]);

  const { contains } = useFilter({ sensitivity: 'base' });
  const withIcons = items.some((i) => i.icon || i.children?.some((c) => c.icon));
  const row = (it: Item): ReactNode => <CommandRow key={it.id} item={it} withIcons={withIcons} />;
  return (
    <ModalOverlay className="carbon-scrim carbon-scrim--palette" isOpen={open} onOpenChange={setOpen} isDismissable>
      <Modal className="carbon-palette">
        <RDialog className="carbon-palette__dialog" data-cds-layer="1" aria-label="Command palette">
          <LayoutRegion region="page">
            <Autocomplete filter={contains}>
              <SearchField className="carbon-palette__search" aria-label="Search commands" autoFocus>
                <span className="carbon-palette__glyph" aria-hidden>
                  <Icon name="search" size={16} />
                </span>
                <Input className="carbon-palette__input" placeholder={placeholder} />
              </SearchField>
              <RMenu
                className="carbon-palette__list"
                aria-label="Commands"
                onAction={(k) => {
                  onAction?.(k as Key);
                  setOpen(false);
                }}
                renderEmptyState={() => <div className="carbon-palette__empty">No matching commands</div>}
              >
                {items.map((group) =>
                  group.children ? (
                    <MenuSection key={group.id} className="carbon-palette__section">
                      <Header className="carbon-palette__head">{group.label}</Header>
                      {group.children.map(row)}
                    </MenuSection>
                  ) : (
                    row(group)
                  ),
                )}
              </RMenu>
            </Autocomplete>
          </LayoutRegion>
          <div className="carbon-palette__foot" aria-hidden>
            <span><Kbd>↑↓</Kbd> Navigate</span>
            <span><Kbd>↵</Kbd> Select</span>
            <span><Kbd>esc</Kbd> Close</span>
          </div>
        </RDialog>
      </Modal>
    </ModalOverlay>
  );
}

function CommandRow({ item, withIcons }: { item: Item; withIcons: boolean }) {
  return (
    <MenuItem
      id={item.id}
      textValue={item.label}
      isDisabled={item.isDisabled}
      className={cx('carbon-menu__item', 'carbon-palette__item', item.isDestructive && 'carbon-menu__item--danger')}
    >
      <ItemBody item={item} withIcons={withIcons} withCheck={false} isSelected={false} />
    </MenuItem>
  );
}

export const overlays: Partial<ThemeComponents> = { Dialog, Sheet, Popover, Tooltip, Menu, ContextMenu, CommandPalette };
