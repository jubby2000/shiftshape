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
  Text,
  Tooltip as RTooltip,
  TooltipTrigger,
  useFilter,
  type Selection,
} from 'react-aria-components';
import {
  Button,
  Icon,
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
import { Kbd, renderMenuItems } from '../lib/overlays-menu';

// Geist: Dialog, Sheet, Popover, Tooltip, Menu, ContextMenu, CommandPalette.
// Styles for this group live in ../styles/overlays.css.

/* ------------------------------------------------------------------ Dialog */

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
  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={onOpenChange}>
      {trigger}
      <ModalOverlay className="geist-scrim" isDismissable={!isAlert} isKeyboardDismissDisabled={isAlert}>
        <Modal className={cx('geist-dialog', `geist-dialog--${size}`)}>
          <RDialog role={role} className="geist-dialog__frame">
            {({ close }) => (
              <>
                <div className="geist-dialog__body">
                  <div className="geist-dialog__head">
                    {icon && <span className="geist-dialog__icon">{icon}</span>}
                    <Heading slot="title" className="geist-dialog__title">
                      {title}
                    </Heading>
                    {!isAlert && (
                      <RButton slot="close" className="geist-dialog__close" aria-label="Close">
                        <Icon name="close" size={16} />
                      </RButton>
                    )}
                  </div>
                  {description && <p className="geist-dialog__desc">{description}</p>}
                  {children}
                </div>
                {(primaryAction || secondaryAction) && (
                  <div className="geist-dialog__foot">
                    {secondaryAction && (
                      <Button variant="secondary" size="sm" onPress={() => (secondaryAction.onPress ? secondaryAction.onPress(close) : close())}>
                        {secondaryAction.label}
                      </Button>
                    )}
                    {primaryAction && (
                      <Button
                        size="sm"
                        tone={critical ? 'critical' : 'accent'}
                        onPress={() => (primaryAction.onPress ? primaryAction.onPress(close) : close())}
                      >
                        {primaryAction.label}
                      </Button>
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

// shortcut: no drag-to-snap. Detents only bound the height (smallest = min, largest = max); upgrade by moving to RAC <Sheet> once it leaves preview.
function Sheet({ trigger, title, children, placement = 'bottom', detents, showHandle, isOpen, onOpenChange }: SheetProps) {
  const bounds =
    placement === 'bottom' && detents?.length
      ? ({ '--sheet-min': `${Math.min(...detents) * 100}%`, '--sheet-max': `${Math.max(...detents) * 100}%` } as CSSProperties)
      : undefined;
  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={onOpenChange}>
      {trigger}
      <ModalOverlay className={cx('geist-scrim', 'geist-scrim--sheet', `geist-scrim--${placement}`)} isDismissable>
        <Modal className={cx('geist-sheet', `geist-sheet--${placement}`)} style={bounds}>
          <RDialog className="geist-sheet__frame" aria-label={title ? undefined : 'Sheet'}>
            {showHandle && placement === 'bottom' && <div className="geist-sheet__handle" aria-hidden />}
            <div className="geist-sheet__head">
              {title ? (
                <Heading slot="title" className="geist-sheet__title">
                  {title}
                </Heading>
              ) : (
                <span className="geist-sheet__title" aria-hidden />
              )}
              <RButton slot="close" className="geist-dialog__close" aria-label="Close">
                <Icon name="close" size={16} />
              </RButton>
            </div>
            <div className="geist-sheet__body">{children}</div>
          </RDialog>
        </Modal>
      </ModalOverlay>
    </DialogTrigger>
  );
}

/* ----------------------------------------------------------------- Popover */

function Popover({ trigger, children, title, placement = 'bottom', showArrow }: PopoverProps) {
  return (
    <DialogTrigger>
      {trigger}
      <RPopover placement={placement} offset={showArrow ? 12 : 8} className={cx('geist-popover', showArrow && 'geist-popover--arrow')}>
        {showArrow && (
          <OverlayArrow className="geist-arrow">
            <svg viewBox="0 0 16 8" width={16} height={8} aria-hidden>
              <path d="M0 8 L8 0.7 L16 8" />
            </svg>
          </OverlayArrow>
        )}
        <RDialog className="geist-popover__frame" aria-label={title ? undefined : 'Popover'}>
          {title && (
            <Heading slot="title" className="geist-popover__title">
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

function Tooltip({ children, content, title, action, placement = 'top' }: TooltipProps) {
  // The action is a RAC button inside the tooltip; it would swallow the trigger's FocusableContext ref and
  // become the positioning anchor (tooltip lands at the viewport corner). An explicit anchor avoids that.
  const anchor = useRef<HTMLSpanElement>(null);
  return (
    <TooltipTrigger delay={250} closeDelay={0}>
      {action ? <span ref={anchor} className="geist-tooltip-anchor">{children}</span> : children}
      <RTooltip triggerRef={action ? anchor : undefined} placement={placement} offset={8} className="geist-tooltip">
        {title && <strong className="geist-tooltip__title">{title}</strong>}
        <span>{content}</span>
        {action && (
          <RButton className="geist-tooltip__action" onPress={action.onPress}>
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
      <RPopover placement={placement} offset={8} className="geist-popover geist-popover--menu">
        <RMenu
          className="geist-menu"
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

// shortcut: opens on the `contextmenu` event (right-click, Shift+F10, Android long-press). iOS Safari has none; upgrade with a long-press handler if needed.
function ContextMenu({ children, items, onAction }: ContextMenuProps) {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  return (
    <div
      className="geist-ctx"
      onContextMenu={(e) => {
        e.preventDefault();
        setAt({ x: e.clientX, y: e.clientY });
      }}
    >
      {children}
      <MenuTrigger isOpen={at !== null} onOpenChange={(o) => !o && setAt(null)}>
        <RButton
          className="geist-ctx__anchor"
          aria-label="Context menu"
          excludeFromTabOrder
          style={at ? { left: at.x, top: at.y } : undefined}
        />
        <RPopover placement="bottom start" offset={2} className="geist-popover geist-popover--menu">
          <RMenu
            className="geist-menu"
            autoFocus="first"
            onAction={(k) => {
              onAction?.(k as Key);
            }}
          >
            {renderMenuItems(items, onAction, false)}
          </RMenu>
        </RPopover>
      </MenuTrigger>
    </div>
  );
}

/* --------------------------------------------------------- CommandPalette */

function CommandPalette({ isOpen, onOpenChange, bindShortcut = true, placeholder = 'Type a command…', items, onAction }: CommandPaletteProps) {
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
  const row = (it: Item): ReactNode => (
    <CommandRow key={it.id} item={it} />
  );
  return (
    <ModalOverlay className="geist-scrim geist-scrim--palette" isOpen={open} onOpenChange={setOpen} isDismissable>
      <Modal className="geist-palette">
        <RDialog className="geist-palette__frame" aria-label="Command palette">
          <Autocomplete filter={contains}>
            <SearchField className="geist-palette__search" aria-label="Search commands" autoFocus>
              <span className="geist-palette__glyph" aria-hidden>
                <Icon name="search" size={16} />
              </span>
              <Input className="geist-palette__input" placeholder={placeholder} />
            </SearchField>
            <RMenu
              className="geist-palette__list"
              aria-label="Commands"
              onAction={(k) => {
                onAction?.(k as Key);
                setOpen(false);
              }}
              renderEmptyState={() => <div className="geist-palette__empty">No matching commands</div>}
            >
              {items.map((group) =>
                group.children ? (
                  <MenuSection key={group.id} className="geist-palette__section">
                    <Header className="geist-palette__head">{group.label}</Header>
                    {group.children.map(row)}
                  </MenuSection>
                ) : (
                  row(group)
                ),
              )}
            </RMenu>
          </Autocomplete>
          <div className="geist-palette__foot" aria-hidden>
            <span><Kbd>↑↓</Kbd> Navigate</span>
            <span><Kbd>↵</Kbd> Select</span>
            <span><Kbd>esc</Kbd> Close</span>
          </div>
        </RDialog>
      </Modal>
    </ModalOverlay>
  );
}

function CommandRow({ item }: { item: Item }) {
  return (
    <MenuItem
      id={item.id}
      textValue={item.label}
      isDisabled={item.isDisabled}
      className={cx('geist-menu__item', 'geist-palette__item', item.isDestructive && 'geist-menu__item--destructive')}
    >
      <span className="geist-menu__icon" aria-hidden>
        {item.icon}
      </span>
      <span className="geist-menu__text">
        <Text slot="label" className="geist-menu__label">
          {item.label}
        </Text>
        {item.description && (
          <Text slot="description" className="geist-menu__desc">
            {item.description}
          </Text>
        )}
      </span>
      {item.shortcut && <Kbd>{item.shortcut}</Kbd>}
    </MenuItem>
  );
}

export const overlays: Partial<ThemeComponents> = { Dialog, Sheet, Popover, Tooltip, Menu, ContextMenu, CommandPalette };
