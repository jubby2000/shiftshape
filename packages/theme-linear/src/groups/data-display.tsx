'use client';
import { useState, type CSSProperties, type ReactNode } from 'react';
import {
  Button as RButton,
  Cell,
  Checkbox as RCheckbox,
  Column,
  ColumnResizer,
  Disclosure,
  DisclosureGroup,
  DisclosurePanel,
  Heading,
  Label,
  ListBox,
  ListBoxItem,
  ResizableTableContainer,
  Row,
  Separator as RSeparator,
  Table as RTable,
  TableBody,
  TableHeader,
  Tag,
  TagGroup as RTagGroup,
  TagList,
  Text,
  Tree as RTree,
  TreeItem,
  TreeItemContent,
} from 'react-aria-components';
import { Icon, space, useLayout } from '@shiftshape/core';
import type {
  AccordionProps,
  AvatarGroupProps,
  AvatarProps,
  BadgeProps,
  CardProps,
  Key,
  ListProps,
  SeparatorProps,
  TableColumn,
  TableProps,
  TagGroupProps,
  ThemeComponents,
  TreeNode,
  TreeProps,
} from '@shiftshape/core';
import { concentricStyle } from '../lib/layout-concentric';
import { cx } from '../lib/parts';
import { colorSlot, initials } from '../lib/data-display-person';

// Linear: Table, List, Tree, Card, Accordion, Avatar, AvatarGroup, Badge, TagGroup, Separator.
// Styles in ../styles/data-display.css (measured values are listed at the top of that file).

/** Same markup and classes as the Checkbox in selection.tsx, so selection.css styles it. */
function CheckSlot() {
  return (
    <RCheckbox slot="selection" className="ln-focusable ln-check ln-check--bare">
      <span className="ln-check__box" aria-hidden>
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path className="ln-check__tick" d="M4.25 8.5l2.4 2.4 5.1-5.6" />
          <path className="ln-check__dash" d="M4.5 8h7" />
        </svg>
      </span>
    </RCheckbox>
  );
}

/* ------------------------------------------------------------------- Table */
/** Linear's issue list: dense rows, no grid, a faint hairline under each row, hover fill. */
function Table<T extends { id: Key }>({
  'aria-label': ariaLabel,
  columns,
  rows,
  selectionMode = 'none',
  selectedKeys,
  onSelectionChange,
  sortDescriptor,
  onSortChange,
  onRowAction,
  emptyState,
  density = 'regular',
  allowsResizing,
  rowHref,
  rowTone,
}: TableProps<T>) {
  const resizable = allowsResizing ?? columns.some((c) => c.width !== undefined);
  const header = (c: TableColumn<T>) => (
    <Column
      key={c.id}
      id={c.id}
      isRowHeader={c.isRowHeader}
      allowsSorting={c.allowsSorting}
      {...(resizable ? { defaultWidth: c.width, minWidth: 64 } : { width: c.width })}
      className="ln-focusable ln-table__th"
      data-align={c.align ?? 'start'}
    >
      {({ allowsSorting, sortDirection }) => (
        <div className="ln-table__thin">
          <span className="ln-table__title">{c.title}</span>
          {allowsSorting && (
            <span className="ln-table__sort" data-dir={sortDirection ?? 'none'} aria-hidden>
              <Icon name={sortDirection === 'descending' ? 'chevronDown' : 'chevronUp'} size={12} />
            </span>
          )}
          {resizable && <ColumnResizer className="ln-table__resizer" />}
        </div>
      )}
    </Column>
  );

  const table = (
    <RTable
      aria-label={ariaLabel}
      className="ln-table"
      data-density={density}
      selectionMode={selectionMode}
      selectedKeys={selectedKeys}
      onSelectionChange={onSelectionChange}
      sortDescriptor={sortDescriptor}
      onSortChange={onSortChange}
      onRowAction={onRowAction ? (k) => onRowAction(k as Key) : undefined}
    >
      <TableHeader className="ln-table__head">
        {selectionMode !== 'none' && (
          <Column key="__sel" id="__sel" width={40} minWidth={40} maxWidth={40} className="ln-table__th ln-table__sel">
            {selectionMode === 'multiple' ? <CheckSlot /> : null}
          </Column>
        )}
        {columns.map(header)}
      </TableHeader>
      <TableBody items={rows} renderEmptyState={() => <div className="ln-table__empty">{emptyState ?? 'No results'}</div>}>
        {(row) => (
          <Row id={row.id} className="ln-focusable ln-table__row" href={rowHref?.(row)} data-ss-row-tone={rowTone?.(row)}>
            {selectionMode !== 'none' && (
              <Cell className="ln-table__td ln-table__sel">
                <CheckSlot />
              </Cell>
            )}
            {columns.map((c) => (
              <Cell key={c.id} className="ln-table__td" data-align={c.align ?? 'start'}>
                {c.accessor(row)}
              </Cell>
            ))}
          </Row>
        )}
      </TableBody>
    </RTable>
  );

  return resizable ? <ResizableTableContainer className="ln-table-wrap">{table}</ResizableTableContainer> : <div className="ln-table-wrap">{table}</div>;
}

/* -------------------------------------------------------------------- List */
function List({ 'aria-label': ariaLabel, items, selectionMode = 'none', selectedKeys, onSelectionChange, onAction, variant = 'plain', header, footer }: ListProps) {
  return (
    <div className={cx('ln-list', `ln-list--${variant}`)}>
      {header && <div className="ln-list__header">{header}</div>}
      <ListBox
        aria-label={ariaLabel}
        className="ln-list__box"
        selectionMode={selectionMode}
        selectedKeys={selectedKeys}
        onSelectionChange={onSelectionChange}
        onAction={onAction ? (k) => onAction(k as Key) : undefined}
      >
        {items.map((it) => (
          <ListBoxItem key={it.id} id={it.id} textValue={it.title} href={it.href} isDisabled={it.isDisabled} className="ln-focusable ln-list__item" data-sub={it.subtitle ? '' : undefined}>
            {it.leading && <span className="ln-list__lead">{it.leading}</span>}
            <span className="ln-list__text">
              <Text slot="label" className="ln-list__title">
                {it.title}
              </Text>
              {it.subtitle && (
                <Text slot="description" className="ln-list__sub">
                  {it.subtitle}
                </Text>
              )}
            </span>
            {it.trailing && <span className="ln-list__trail" data-ss-list-trailing="">{it.trailing}</span>}
            {it.hasChevron && (
              <span className="ln-list__chev" aria-hidden>
                <Icon name="chevronEnd" size={14} />
              </span>
            )}
          </ListBoxItem>
        ))}
      </ListBox>
      {footer && <div className="ln-list__footer">{footer}</div>}
    </div>
  );
}

/* -------------------------------------------------------------------- Tree */
function renderNode(n: TreeNode): ReactNode {
  return (
    <TreeItem key={n.id} id={n.id} textValue={n.label} className="ln-focusable ln-tree__item">
      <TreeItemContent>
        {({ hasChildItems, isExpanded, selectionMode, level }) => (
          <div className="ln-tree__row" style={{ '--_lvl': level - 1 } as CSSProperties}>
            {selectionMode === 'multiple' && <CheckSlot />}
            {hasChildItems ? (
              <RButton slot="chevron" className="ln-tree__chev" data-expanded={isExpanded || undefined}>
                <Icon name="chevronEnd" size={12} />
              </RButton>
            ) : (
              <span className="ln-tree__chev ln-tree__chev--leaf" aria-hidden />
            )}
            {n.icon && <span className="ln-tree__icon">{n.icon}</span>}
            <span className="ln-tree__label">{n.label}</span>
          </div>
        )}
      </TreeItemContent>
      {n.children?.map(renderNode)}
    </TreeItem>
  );
}

function Tree({ 'aria-label': ariaLabel, items, selectionMode = 'none', selectedKeys, onSelectionChange, defaultExpandedKeys, onAction }: TreeProps) {
  return (
    <RTree
      aria-label={ariaLabel}
      className="ln-tree"
      selectionMode={selectionMode}
      selectedKeys={selectedKeys}
      onSelectionChange={onSelectionChange}
      defaultExpandedKeys={defaultExpandedKeys}
      onAction={onAction ? (k) => onAction(k as Key) : undefined}
    >
      {items.map(renderNode)}
    </RTree>
  );
}

/* -------------------------------------------------------------------- Card */
/** Linear project card: a 1px-ringed panel at 8px radius, 14px / 590 name, tertiary description. */
function Card({ children, title, subtitle, media, actions, headerAction, variant = 'elevated', onPress }: CardProps) {
  const { depth } = useLayout();
  const pad = depth <= 1 ? 'lg' : depth === 2 ? 'md' : 'sm';
  const style = concentricStyle(depth, undefined, space(pad));
  const heading = title && (
    <div className="ln-card__head" data-ss-card-head="">
      <h3 className="ln-card__title">
        {onPress ? (
          <RButton className="ln-focusable ln-card__press" onPress={onPress}>
            {title}
          </RButton>
        ) : (
          title
        )}
      </h3>
      {subtitle && <p className="ln-card__subtitle">{subtitle}</p>}
      {headerAction && <div data-ss-card-action="">{headerAction}</div>}
    </div>
  );
  return (
    <article className={cx('ln-card', `ln-card--${variant}`, onPress && 'ln-card--press')} style={style}>
      {!title && onPress && <RButton className="ln-focusable ln-card__press ln-card__press--bare" aria-label={subtitle ?? 'Open'} onPress={onPress} />}
      {media && <div className="ln-card__media">{media}</div>}
      {heading}
      {children && <div className="ln-card__body">{children}</div>}
      {actions && <div className="ln-card__actions">{actions}</div>}
    </article>
  );
}

/* --------------------------------------------------------------- Accordion */
function Accordion({ items, allowsMultipleExpanded, defaultExpandedKeys }: AccordionProps) {
  return (
    <DisclosureGroup className="ln-acc" allowsMultipleExpanded={allowsMultipleExpanded} defaultExpandedKeys={defaultExpandedKeys}>
      {items.map((it) => (
        <Disclosure key={it.id} id={it.id} isDisabled={it.isDisabled} className="ln-acc__item">
          <Heading level={3} className="ln-acc__heading">
            <RButton slot="trigger" className="ln-focusable ln-acc__trigger">
              <span className="ln-acc__chev" aria-hidden>
                <Icon name="chevronEnd" size={12} />
              </span>
              <span className="ln-acc__title">{it.title}</span>
            </RButton>
          </Heading>
          <DisclosurePanel className="ln-acc__panel">
            <div className="ln-acc__content">{it.content}</div>
          </DisclosurePanel>
        </Disclosure>
      ))}
    </DisclosureGroup>
  );
}

/* ------------------------------------------------------------------ Avatar */
function Face({ name, src }: { name: string; src?: string }) {
  const [broken, setBroken] = useState(false);
  if (src && !broken) return <img className="ln-avatar__img" src={src} alt={name} onError={() => setBroken(true)} />;
  return (
    <span className="ln-avatar__initials" role="img" aria-label={name}>
      {initials(name)}
    </span>
  );
}

function Avatar({ name, src, size = 'md', status, shape = 'circle' }: AvatarProps) {
  return (
    <span className={cx('ln-avatar', `ln-avatar--${size}`)} data-shape={shape} data-c={colorSlot(name)}>
      <Face name={name} src={src} />
      {status && <span className="ln-avatar__status" data-status={status} role="img" aria-label={status} />}
    </span>
  );
}

function AvatarGroup({ people, max = 4, size = 'md', shape = 'circle' }: AvatarGroupProps) {
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  return (
    <div className={cx('ln-avatars', `ln-avatars--${size}`)} data-shape={shape} role="group" aria-label={`${people.length} people`}>
      {shown.map((p, i) => (
        <span key={`${p.name}${i}`} className={cx('ln-avatar', `ln-avatar--${size}`)} data-shape={shape} data-c={colorSlot(p.name)} style={{ zIndex: shown.length - i }}>
          <Face name={p.name} src={p.src} />
        </span>
      ))}
      {rest > 0 && (
        <span className={cx('ln-avatar', 'ln-avatar--more', `ln-avatar--${size}`)} data-shape={shape} role="img" aria-label={`${rest} more`}>
          <span className="ln-avatar__initials">+{rest}</span>
        </span>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------- Badge */
function Badge({ children, tone = 'neutral', max = 99 }: BadgeProps) {
  const content = typeof children === 'number' && children > max ? `${max}+` : children;
  const dot = children === undefined || children === null || children === false;
  return <span className={cx('ln-badge', `ln-badge--${tone}`, dot && 'ln-badge--dot')}>{!dot && content}</span>;
}

/* ---------------------------------------------------------------- TagGroup */
/** Linear labels: a pill with a coloured dot (colour from the label text) and 12px text. */
function TagGroup({ label, items, selectionMode = 'none', selectedKeys, defaultSelectedKeys, onSelectionChange, onRemove }: TagGroupProps) {
  return (
    <RTagGroup
      className="ln-tags"
      aria-label={label ? undefined : 'Tags'}
      selectionMode={selectionMode}
      selectedKeys={selectedKeys}
      defaultSelectedKeys={defaultSelectedKeys}
      onSelectionChange={onSelectionChange}
      onRemove={onRemove}
    >
      {label && <Label className="ln-label">{label}</Label>}
      <TagList className="ln-tags__list">
        {items.map((it) => (
          <Tag key={it.id} id={it.id} textValue={it.label} className="ln-focusable ln-tag" data-c={colorSlot(it.label)}>
            {({ allowsRemoving }) => (
              <>
                {it.icon ? <span className="ln-tag__icon">{it.icon}</span> : <span className="ln-tag__dot" aria-hidden />}
                <span className="ln-tag__label">{it.label}</span>
                {allowsRemoving && (
                  <RButton slot="remove" className="ln-tag__remove">
                    <Icon name="close" size={10} />
                  </RButton>
                )}
              </>
            )}
          </Tag>
        ))}
      </TagList>
    </RTagGroup>
  );
}

/* --------------------------------------------------------------- Separator */
function Separator({ orientation = 'horizontal', isInset }: SeparatorProps) {
  return <RSeparator orientation={orientation} className={cx('ln-sep', orientation === 'vertical' && 'ln-sep--v', isInset && 'ln-sep--inset')} />;
}

export const dataDisplay: Partial<ThemeComponents> = {
  Table: Table as ThemeComponents['Table'],
  List,
  Tree,
  Card,
  Accordion,
  Avatar,
  AvatarGroup,
  Badge,
  TagGroup,
  Separator,
};
