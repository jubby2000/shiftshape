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

// Linear: Dialog, Sheet, Popover, Tooltip, Menu, ContextMenu, CommandPalette. Styles in ../styles/overlays.css.
// Numbers marked [measured] come from linear.app's shipped CSS (see overlays.css header).

/* ------------------------------------------------------------------ Dialog */

function Dialog({ trigger, title, description, icon, children, primaryAction, secondaryAction, role = 'dialog', size = 'md', isOpen, onOpenChange }: DialogProps) {
  const isAlert = role === 'alertdialog';
  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={onOpenChange}>
      {trigger}
      <ModalOverlay className="ln-scrim" isDismissable={!isAlert} isKeyboardDismissDisabled={isAlert}>
        <Modal className={cx('ln-dialog', `ln-dialog--${size}`)}>
          <RDialog role={role} className="ln-dialog__frame">
            {({ close }) => (
              <>
                <div className="ln-dialog__head">
                  {icon && <span className="ln-dialog__icon">{icon}</span>}
                  <div className="ln-dialog__titles">
                    <Heading slot="title" className="ln-dialog__title">
                      {title}
                    </Heading>
                    {description && <p className="ln-dialog__desc">{description}</p>}
                  </div>
                  {!isAlert && (
                    <RButton slot="close" className="ln-focusable ln-dialog__close" aria-label="Close">
                      <Icon name="close" size={16} />
                    </RButton>
                  )}
                </div>
                {children && <div className="ln-dialog__body">{children}</div>}
                {(primaryAction || secondaryAction) && (
                  <div className="ln-dialog__foot">
                    {secondaryAction && (
                      <Button variant="secondary" onPress={() => (secondaryAction.onPress ? secondaryAction.onPress(close) : close())}>
                        {secondaryAction.label}
                      </Button>
                    )}
                    {primaryAction && (
                      <Button tone={primaryAction.tone ?? 'accent'} onPress={() => (primaryAction.onPress ? primaryAction.onPress(close) : close())}>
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

// shortcut: no drag-to-snap. Detents only bound a bottom sheet's height (smallest = min, largest = max); upgrade when RAC ships a Sheet.
function Sheet({ trigger, title, children, placement = 'end', detents, showHandle, isOpen, onOpenChange }: SheetProps) {
  const bounds =
    placement === 'bottom' && detents?.length
      ? ({ '--sheet-min': `${Math.min(...detents) * 100}%`, '--sheet-max': `${Math.max(...detents) * 100}%` } as CSSProperties)
      : undefined;
  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={onOpenChange}>
      {trigger}
      <ModalOverlay className={cx('ln-scrim', 'ln-scrim--sheet', `ln-scrim--${placement}`)} isDismissable>
        <Modal className={cx('ln-sheet', `ln-sheet--${placement}`)} style={bounds}>
          <RDialog className="ln-sheet__frame" aria-label={title ? undefined : 'Panel'}>
            {showHandle && placement === 'bottom' && <div className="ln-sheet__handle" aria-hidden />}
            <div className="ln-sheet__head">
              {title ? (
                <Heading slot="title" className="ln-sheet__title">
                  {title}
                </Heading>
              ) : (
                <span className="ln-sheet__title" aria-hidden />
              )}
              <RButton slot="close" className="ln-focusable ln-dialog__close" aria-label="Close">
                <Icon name="close" size={16} />
              </RButton>
            </div>
            <div className="ln-sheet__body">{children}</div>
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
      <RPopover placement={placement} offset={showArrow ? 10 : 6} className="ln-popover">
        {showArrow && (
          <OverlayArrow className="ln-arrow">
            <svg viewBox="0 0 12 6" width={12} height={6} aria-hidden>
              <path d="M0 6 L6 0.5 L12 6" />
            </svg>
          </OverlayArrow>
        )}
        <RDialog className="ln-popover__frame" aria-label={title ? undefined : 'Popover'}>
          {title && (
            <Heading slot="title" className="ln-popover__title">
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
  // An action button inside the tooltip would hijack the trigger ref; an explicit anchor keeps positioning right.
  const anchor = useRef<HTMLSpanElement>(null);
  return (
    <TooltipTrigger delay={400} closeDelay={0}>
      {action ? (
        <span ref={anchor} className="ln-tooltip-anchor">
          {children}
        </span>
      ) : (
        children
      )}
      <RTooltip triggerRef={action ? anchor : undefined} placement={placement} offset={6} className="ln-tooltip">
        {title && <strong className="ln-tooltip__title">{title}</strong>}
        <span className="ln-tooltip__text">{content}</span>
        {action && (
          <RButton className="ln-focusable ln-tooltip__action" onPress={action.onPress}>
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
      <RPopover placement={placement} offset={4} className="ln-popover ln-popover--menu">
        <RMenu
          className="ln-menu"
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
      className="ln-ctx"
      onContextMenu={(e) => {
        e.preventDefault();
        setAt({ x: e.clientX, y: e.clientY });
      }}
    >
      {children}
      <MenuTrigger isOpen={at !== null} onOpenChange={(o) => !o && setAt(null)}>
        <RButton className="ln-ctx__anchor" aria-label="Context menu" excludeFromTabOrder style={at ? { left: at.x, top: at.y } : undefined} />
        <RPopover placement="bottom start" offset={2} className="ln-popover ln-popover--menu">
          <RMenu className="ln-menu" autoFocus="first" onAction={(k) => onAction?.(k as Key)}>
            {renderMenuItems(items, onAction, false)}
          </RMenu>
        </RPopover>
      </MenuTrigger>
    </div>
  );
}

/* --------------------------------------------------------- CommandPalette */

function CommandPalette({ isOpen, onOpenChange, bindShortcut = true, placeholder = 'Type a command or search…', items, onAction }: CommandPaletteProps) {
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
    <ModalOverlay className="ln-scrim ln-scrim--palette" isOpen={open} onOpenChange={setOpen} isDismissable>
      <Modal className="ln-palette">
        <RDialog className="ln-palette__frame" aria-label="Command menu">
          <Autocomplete filter={contains}>
            <SearchField className="ln-palette__search" aria-label="Search commands" autoFocus>
              <Input className="ln-palette__input" placeholder={placeholder} />
            </SearchField>
            <RMenu
              className="ln-palette__list"
              aria-label="Commands"
              onAction={(k) => {
                onAction?.(k as Key);
                setOpen(false);
              }}
              renderEmptyState={() => <div className="ln-palette__empty">No results</div>}
            >
              {items.map((group) =>
                group.children ? (
                  <MenuSection key={group.id} className="ln-palette__section">
                    <Header className="ln-palette__head">{group.label}</Header>
                    {group.children.map(row)}
                  </MenuSection>
                ) : (
                  row(group)
                ),
              )}
            </RMenu>
          </Autocomplete>
          <div className="ln-palette__foot" aria-hidden>
            <span>
              <Kbd>↑</Kbd>
              <Kbd>↓</Kbd> Navigate
            </span>
            <span>
              <Kbd>↵</Kbd> Select
            </span>
            <span className="ln-palette__foot-end">
              <Kbd>esc</Kbd> Close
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
      className={cx('ln-palette__item', item.isDestructive && 'ln-palette__item--destructive')}
    >
      <span className="ln-palette__icon" aria-hidden>
        {item.icon}
      </span>
      <span className="ln-palette__text">
        <Text slot="label" className="ln-palette__label">
          {item.label}
        </Text>
        {item.description && (
          <Text slot="description" className="ln-palette__desc">
            {item.description}
          </Text>
        )}
      </span>
      {item.shortcut && <Kbd>{item.shortcut}</Kbd>}
    </MenuItem>
  );
}

export const overlays: Partial<ThemeComponents> = { Dialog, Sheet, Popover, Tooltip, Menu, ContextMenu, CommandPalette };
