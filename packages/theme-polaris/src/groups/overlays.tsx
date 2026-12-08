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
import { concentric } from '../lib/layout-parts';
import { Kbd, renderMenuItems } from '../lib/overlays-menu';

// Polaris: Dialog (Modal), Sheet, Popover, Tooltip, Menu / ContextMenu (ActionList in a Popover), CommandPalette.
// Styles live in ../styles/overlays.css.

/* ------------------------------------------------------------------ Dialog */

function Dialog({ trigger, title, description, icon, children, primaryAction, secondaryAction, role = 'dialog', size = 'md', isOpen, onOpenChange }: DialogProps) {
  const isAlert = role === 'alertdialog';
  const critical = primaryAction?.tone === 'critical';
  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={onOpenChange}>
      {trigger}
      <ModalOverlay className="polaris-scrim" isDismissable={!isAlert} isKeyboardDismissDisabled={isAlert}>
        <Modal className={cx('polaris-dialog', `polaris-dialog--${size}`)}>
          <RDialog
            role={role}
            className="polaris-dialog__frame"
            style={concentric({ parentDepth: 0, fallback: 'var(--p-border-radius-300)', padding: 'var(--p-space-400)', reads: false })}
          >
            {({ close }) => (
              <>
                <div className="polaris-dialog__head">
                  <Heading slot="title" className="polaris-dialog__title">
                    {title}
                  </Heading>
                  {!isAlert && (
                    <RButton slot="close" className="polaris-close" aria-label="Close">
                      <Icon name="close" size={20} />
                    </RButton>
                  )}
                </div>
                <div className="polaris-dialog__body">
                  {(icon || description) && (
                    <div className="polaris-dialog__lead">
                      {icon && <span className="polaris-dialog__icon">{icon}</span>}
                      {description && <p className="polaris-dialog__desc">{description}</p>}
                    </div>
                  )}
                  {children}
                </div>
                {(primaryAction || secondaryAction) && (
                  <div className="polaris-dialog__foot">
                    {secondaryAction && (
                      <Button variant="secondary" onPress={() => (secondaryAction.onPress ? secondaryAction.onPress(close) : close())}>
                        {secondaryAction.label}
                      </Button>
                    )}
                    {primaryAction && (
                      <Button tone={critical ? 'critical' : 'accent'} onPress={() => (primaryAction.onPress ? primaryAction.onPress(close) : close())}>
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

// shortcut: no drag-to-snap. Detents only bound the height (smallest = min, largest = max); Polaris' own Sheet is a fixed side panel.
function Sheet({ trigger, title, children, placement = 'end', detents, showHandle, isOpen, onOpenChange }: SheetProps) {
  const bounds =
    placement === 'bottom' && detents?.length
      ? ({ '--sheet-min': `${Math.min(...detents) * 100}%`, '--sheet-max': `${Math.max(...detents) * 100}%` } as CSSProperties)
      : undefined;
  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={onOpenChange}>
      {trigger}
      <ModalOverlay className={cx('polaris-scrim', 'polaris-scrim--sheet', `polaris-scrim--${placement}`)} isDismissable>
        <Modal className={cx('polaris-sheet', `polaris-sheet--${placement}`)} style={bounds}>
          <RDialog className="polaris-sheet__frame" aria-label={title ? undefined : 'Sheet'}>
            {showHandle && placement === 'bottom' && <div className="polaris-sheet__handle" aria-hidden />}
            <div className="polaris-sheet__head">
              {title ? (
                <Heading slot="title" className="polaris-sheet__title">
                  {title}
                </Heading>
              ) : (
                <span className="polaris-sheet__title" aria-hidden />
              )}
              <RButton slot="close" className="polaris-close" aria-label="Close">
                <Icon name="close" size={20} />
              </RButton>
            </div>
            <div className="polaris-sheet__body">{children}</div>
          </RDialog>
        </Modal>
      </ModalOverlay>
    </DialogTrigger>
  );
}

/* ----------------------------------------------------------------- Popover */

// shortcut: Polaris' Popover has no arrow, so showArrow is accepted and ignored.
function Popover({ trigger, children, title, placement = 'bottom' }: PopoverProps) {
  return (
    <DialogTrigger>
      {trigger}
      <RPopover placement={placement} offset={4} className="polaris-popover">
        <RDialog className="polaris-popover__frame" aria-label={title ? undefined : 'Popover'}>
          {title && (
            <Heading slot="title" className="polaris-popover__title">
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
  // An action button inside the tooltip would capture the trigger's ref; give RAC an explicit anchor.
  const anchor = useRef<HTMLSpanElement>(null);
  return (
    <TooltipTrigger delay={250} closeDelay={0}>
      {action ? (
        <span ref={anchor} className="polaris-tooltip-anchor">
          {children}
        </span>
      ) : (
        children
      )}
      <RTooltip triggerRef={action ? anchor : undefined} placement={placement} offset={6} className="polaris-tooltip">
        {title && <strong className="polaris-tooltip__title">{title}</strong>}
        <span>{content}</span>
        {action && (
          <RButton className="polaris-tooltip__action" onPress={action.onPress}>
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
      <RPopover placement={placement} offset={4} className="polaris-popover polaris-popover--menu">
        <RMenu
          className="polaris-menu"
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

// shortcut: opens on the `contextmenu` event (right-click, Shift+F10, Android long-press). iOS Safari has none.
function ContextMenu({ children, items, onAction }: ContextMenuProps) {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  return (
    <div
      className="polaris-ctx"
      onContextMenu={(e) => {
        e.preventDefault();
        setAt({ x: e.clientX, y: e.clientY });
      }}
    >
      {children}
      <MenuTrigger isOpen={at !== null} onOpenChange={(o) => !o && setAt(null)}>
        <RButton className="polaris-ctx__anchor" aria-label="Context menu" excludeFromTabOrder style={at ? { left: at.x, top: at.y } : undefined} />
        <RPopover placement="bottom start" offset={2} className="polaris-popover polaris-popover--menu">
          <RMenu className="polaris-menu" autoFocus="first" onAction={(k) => onAction?.(k as Key)}>
            {renderMenuItems(items, onAction, false)}
          </RMenu>
        </RPopover>
      </MenuTrigger>
    </div>
  );
}

/* --------------------------------------------------------- CommandPalette */

function CommandPalette({ isOpen, onOpenChange, bindShortcut = true, placeholder = 'Search', items, onAction }: CommandPaletteProps) {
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
  const row = (it: Item): ReactNode => <CommandRow key={it.id} item={it} />;
  return (
    <ModalOverlay className="polaris-scrim polaris-scrim--palette" isOpen={open} onOpenChange={setOpen} isDismissable>
      <Modal className="polaris-palette">
        <RDialog className="polaris-palette__frame" aria-label="Search">
          <LayoutRegion region="page">
            <Autocomplete filter={contains}>
              <SearchField className="polaris-palette__search" aria-label="Search" autoFocus>
                <span className="polaris-palette__glyph" aria-hidden>
                  <Icon name="search" size={20} />
                </span>
                <Input className="polaris-palette__input" placeholder={placeholder} />
              </SearchField>
              <RMenu
                className="polaris-palette__list"
                aria-label="Results"
                onAction={(k) => {
                  onAction?.(k as Key);
                  setOpen(false);
                }}
                renderEmptyState={() => <div className="polaris-palette__empty">No results found</div>}
              >
                {items.map((group) =>
                  group.children ? (
                    <MenuSection key={group.id} className="polaris-palette__section">
                      <Header className="polaris-palette__head">{group.label}</Header>
                      {group.children.map(row)}
                    </MenuSection>
                  ) : (
                    row(group)
                  ),
                )}
              </RMenu>
            </Autocomplete>
          </LayoutRegion>
          <div className="polaris-palette__foot" aria-hidden>
            <span>
              <Kbd>↑↓</Kbd> navigate
            </span>
            <span>
              <Kbd>↵</Kbd> select
            </span>
            <span>
              <Kbd>esc</Kbd> close
            </span>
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
      className={cx('polaris-menu__item', 'polaris-palette__item', item.isDestructive && 'polaris-menu__item--destructive')}
    >
      <span className="polaris-menu__icon" aria-hidden>
        {item.icon}
      </span>
      <span className="polaris-menu__text">
        <Text slot="label" className="polaris-menu__label">
          {item.label}
        </Text>
        {item.description && (
          <Text slot="description" className="polaris-menu__desc">
            {item.description}
          </Text>
        )}
      </span>
      {item.shortcut && <Kbd>{item.shortcut}</Kbd>}
    </MenuItem>
  );
}

export const overlays: Partial<ThemeComponents> = { Dialog, Sheet, Popover, Tooltip, Menu, ContextMenu, CommandPalette };
