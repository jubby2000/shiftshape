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
} from '@shiftshape/core';
import { cx } from '../lib/parts';
import { Kbd, renderMenuItems } from '../lib/overlays-menu';

// Brutal: Dialog, Sheet, Popover, Tooltip, Menu, ContextMenu, CommandPalette.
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
      <ModalOverlay className="brutal-scrim" isDismissable={!isAlert} isKeyboardDismissDisabled={isAlert}>
        <Modal className={cx('brutal-dialog', `brutal-dialog--${size}`, critical && 'brutal-dialog--critical')}>
          <RDialog role={role} className="brutal-dialog__frame">
            {({ close }) => (
              <>
                <div className="brutal-titlebar">
                  <Heading slot="title" className="brutal-titlebar__title">
                    {title}
                  </Heading>
                  {!isAlert && (
                    <RButton slot="close" className="brutal-titlebar__close" aria-label="Close">
                      <Icon name="close" size={16} />
                    </RButton>
                  )}
                </div>
                <div className="brutal-dialog__body">
                  {(icon || description) && (
                    <div className="brutal-dialog__lead">
                      {icon && <span className="brutal-dialog__icon">{icon}</span>}
                      {description && <p className="brutal-dialog__desc">{description}</p>}
                    </div>
                  )}
                  {children}
                </div>
                {(primaryAction || secondaryAction) && (
                  <div className="brutal-dialog__foot">
                    {secondaryAction && (
                      <Button variant="outline" onPress={() => (secondaryAction.onPress ? secondaryAction.onPress(close) : close())}>
                        {secondaryAction.label}
                      </Button>
                    )}
                    {primaryAction && (
                      <Button
                        tone={primaryAction.tone ?? 'accent'}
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
      <ModalOverlay className={cx('brutal-scrim', 'brutal-scrim--sheet', `brutal-scrim--${placement}`)} isDismissable>
        <Modal className={cx('brutal-sheet', `brutal-sheet--${placement}`)} style={bounds}>
          <RDialog className="brutal-sheet__frame" aria-label={title ? undefined : 'Sheet'}>
            {showHandle && placement === 'bottom' && <div className="brutal-sheet__handle" aria-hidden />}
            <div className="brutal-titlebar">
              {title ? (
                <Heading slot="title" className="brutal-titlebar__title">
                  {title}
                </Heading>
              ) : (
                <span className="brutal-titlebar__title" aria-hidden />
              )}
              <RButton slot="close" className="brutal-titlebar__close" aria-label="Close">
                <Icon name="close" size={16} />
              </RButton>
            </div>
            <div className="brutal-sheet__body">{children}</div>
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
      <RPopover placement={placement} offset={showArrow ? 14 : 8} className={cx('brutal-popover', showArrow && 'brutal-popover--arrow')}>
        {showArrow && (
          <OverlayArrow className="brutal-arrow">
            <svg viewBox="0 0 24 15" width={24} height={15} aria-hidden>
              <path d="M1.5 15 L12 3.6 L22.5 15" />
            </svg>
          </OverlayArrow>
        )}
        <RDialog className="brutal-popover__frame" aria-label={title ? undefined : 'Popover'}>
          {title && (
            <Heading slot="title" className="brutal-popover__title">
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
      {action ? <span ref={anchor} className="brutal-tooltip-anchor">{children}</span> : children}
      <RTooltip triggerRef={action ? anchor : undefined} placement={placement} offset={8} className="brutal-tooltip">
        {title && <strong className="brutal-tooltip__title">{title}</strong>}
        <span>{content}</span>
        {action && (
          <RButton className="brutal-tooltip__action" onPress={action.onPress}>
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
      <RPopover placement={placement} offset={8} className="brutal-popover brutal-popover--menu">
        <RMenu
          className="brutal-menu"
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
      className="brutal-ctx"
      onContextMenu={(e) => {
        e.preventDefault();
        setAt({ x: e.clientX, y: e.clientY });
      }}
    >
      {children}
      <MenuTrigger isOpen={at !== null} onOpenChange={(o) => !o && setAt(null)}>
        <RButton
          className="brutal-ctx__anchor"
          aria-label="Context menu"
          excludeFromTabOrder
          style={at ? { left: at.x, top: at.y } : undefined}
        />
        <RPopover placement="bottom start" offset={2} className="brutal-popover brutal-popover--menu">
          <RMenu
            className="brutal-menu"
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
    <ModalOverlay className="brutal-scrim brutal-scrim--palette" isOpen={open} onOpenChange={setOpen} isDismissable>
      <Modal className="brutal-palette">
        <RDialog className="brutal-palette__frame" aria-label="Command palette">
          <Autocomplete filter={contains}>
            <SearchField className="brutal-palette__search" aria-label="Search commands" autoFocus>
              <span className="brutal-palette__glyph" aria-hidden>
                <Icon name="search" size={24} />
              </span>
              <Input className="brutal-palette__input" placeholder={placeholder} />
            </SearchField>
            <RMenu
              className="brutal-palette__list"
              aria-label="Commands"
              onAction={(k) => {
                onAction?.(k as Key);
                setOpen(false);
              }}
              renderEmptyState={() => <div className="brutal-palette__empty">No matching commands</div>}
            >
              {items.map((group) =>
                group.children ? (
                  <MenuSection key={group.id} className="brutal-palette__section">
                    <Header className="brutal-palette__head">{group.label}</Header>
                    {group.children.map(row)}
                  </MenuSection>
                ) : (
                  row(group)
                ),
              )}
            </RMenu>
          </Autocomplete>
          <div className="brutal-palette__foot" aria-hidden>
            <span><Kbd>↑↓</Kbd> move</span>
            <span><Kbd>↵</Kbd> run</span>
            <span><Kbd>esc</Kbd> close</span>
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
      className={cx('brutal-menu__item', 'brutal-palette__item', item.isDestructive && 'brutal-menu__item--destructive')}
    >
      <span className="brutal-menu__icon" aria-hidden>
        {item.icon}
      </span>
      <span className="brutal-menu__text">
        <Text slot="label" className="brutal-menu__label">
          {item.label}
        </Text>
        {item.description && (
          <Text slot="description" className="brutal-menu__desc">
            {item.description}
          </Text>
        )}
      </span>
      {item.shortcut && <Kbd>{item.shortcut}</Kbd>}
    </MenuItem>
  );
}

export const overlays: Partial<ThemeComponents> = { Dialog, Sheet, Popover, Tooltip, Menu, ContextMenu, CommandPalette };
