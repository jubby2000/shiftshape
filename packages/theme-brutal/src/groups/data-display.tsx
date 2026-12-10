'use client';
import { useState, type ReactNode } from 'react';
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
import { Icon } from '@shiftshape/core';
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
import { cx } from '../lib/parts';
import { colorSlot, initials } from '../lib/data-display-person';

// Brutal: Table, List, Tree, Card, Accordion, Avatar, AvatarGroup, Badge, TagGroup, Separator.
// Styles for this group live in ../styles/data-display.css.

/** Same markup and classes as the Checkbox in selection.tsx, so selection.css styles it. */
function CheckSlot() {
  return (
    <RCheckbox slot="selection" className="brutal-check brutal-check--bare">
      <span className="brutal-check__box" aria-hidden>
        <svg viewBox="0 0 24 24">
          <path className="brutal-check__tick" d="M5 12.5l5 5L19.5 6.5" />
          <path className="brutal-check__dash" d="M6 12h12" />
        </svg>
      </span>
    </RCheckbox>
  );
}

/* ------------------------------------------------------------------- Table */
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
      className="brutal-table__th"
      data-align={c.align ?? 'start'}
    >
      {({ allowsSorting, sortDirection }) => (
        <div className="brutal-table__thin">
          <span className="brutal-table__title">{c.title}</span>
          {allowsSorting && (
            <span className="brutal-table__sort" data-dir={sortDirection ?? 'none'} aria-hidden>
              {sortDirection === 'ascending' ? '▲' : sortDirection === 'descending' ? '▼' : '△'}
            </span>
          )}
          {resizable && <ColumnResizer className="brutal-table__resizer" />}
        </div>
      )}
    </Column>
  );

  const table = (
    <RTable
      aria-label={ariaLabel}
      className="brutal-table"
      data-density={density}
      selectionMode={selectionMode}
      selectedKeys={selectedKeys}
      onSelectionChange={onSelectionChange}
      sortDescriptor={sortDescriptor}
      onSortChange={onSortChange}
      onRowAction={onRowAction ? (k) => onRowAction(k as Key) : undefined}
    >
      <TableHeader className="brutal-table__head">
        {selectionMode !== 'none' && (
          <Column key="__sel" id="__sel" width={48} minWidth={48} maxWidth={48} className="brutal-table__th brutal-table__sel">
            {selectionMode === 'multiple' ? <CheckSlot /> : null}
          </Column>
        )}
        {columns.map(header)}
      </TableHeader>
      <TableBody
        items={rows}
        renderEmptyState={() => <div className="brutal-table__empty">{emptyState ?? 'Nothing here.'}</div>}
      >
        {(row) => (
          <Row id={row.id} className="brutal-table__row" href={rowHref?.(row)} data-ss-row-tone={rowTone?.(row)}>
            {selectionMode !== 'none' && (
              <Cell className="brutal-table__td brutal-table__sel">
                <CheckSlot />
              </Cell>
            )}
            {columns.map((c) => (
              <Cell key={c.id} className="brutal-table__td" data-align={c.align ?? 'start'}>
                {c.accessor(row)}
              </Cell>
            ))}
          </Row>
        )}
      </TableBody>
    </RTable>
  );

  return resizable ? (
    <ResizableTableContainer className="brutal-table-wrap">{table}</ResizableTableContainer>
  ) : (
    <div className="brutal-table-wrap">{table}</div>
  );
}

/* -------------------------------------------------------------------- List */
function List({
  'aria-label': ariaLabel,
  items,
  selectionMode = 'none',
  selectedKeys,
  onSelectionChange,
  onAction,
  variant = 'plain',
  header,
  footer,
}: ListProps) {
  return (
    <div className={cx('brutal-list', `brutal-list--${variant}`)}>
      {header && <div className="brutal-list__header">{header}</div>}
      <ListBox
        aria-label={ariaLabel}
        className="brutal-list__box"
        selectionMode={selectionMode}
        selectedKeys={selectedKeys}
        onSelectionChange={onSelectionChange}
        onAction={onAction ? (k) => onAction(k as Key) : undefined}
      >
        {items.map((it) => (
          <ListBoxItem key={it.id} id={it.id} textValue={it.title} href={it.href} isDisabled={it.isDisabled} className="brutal-list__item">
            {it.leading && <span className="brutal-list__lead">{it.leading}</span>}
            <span className="brutal-list__text">
              <Text slot="label" className="brutal-list__title">
                {it.title}
              </Text>
              {it.subtitle && (
                <Text slot="description" className="brutal-list__sub">
                  {it.subtitle}
                </Text>
              )}
            </span>
            {it.trailing && <span className="brutal-list__trail" data-ss-list-trailing="">{it.trailing}</span>}
            {it.hasChevron && (
              <span className="brutal-list__chev" aria-hidden>
                <Icon name="chevronEnd" size={18} />
              </span>
            )}
          </ListBoxItem>
        ))}
      </ListBox>
      {footer && <div className="brutal-list__footer">{footer}</div>}
    </div>
  );
}

/* -------------------------------------------------------------------- Tree */
function renderNode(n: TreeNode): ReactNode {
  return (
    <TreeItem key={n.id} id={n.id} textValue={n.label} className="brutal-tree__item">
      <TreeItemContent>
        {({ hasChildItems, isExpanded, selectionMode, level }) => (
          <div className="brutal-tree__row" style={{ ['--_lvl' as string]: level - 1 }}>
            {selectionMode === 'multiple' && <CheckSlot />}
            {hasChildItems ? (
              <RButton slot="chevron" className="brutal-tree__chev">
                {isExpanded ? '−' : '+'}
              </RButton>
            ) : (
              <span className="brutal-tree__chev brutal-tree__chev--leaf" aria-hidden />
            )}
            {n.icon && <span className="brutal-tree__icon">{n.icon}</span>}
            <span className="brutal-tree__label">{n.label}</span>
          </div>
        )}
      </TreeItemContent>
      {n.children?.map(renderNode)}
    </TreeItem>
  );
}

function Tree({
  'aria-label': ariaLabel,
  items,
  selectionMode = 'none',
  selectedKeys,
  onSelectionChange,
  defaultExpandedKeys,
  onAction,
}: TreeProps) {
  return (
    <RTree
      aria-label={ariaLabel}
      className="brutal-tree"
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
function Card({ children, title, subtitle, media, actions, headerAction, variant = 'elevated', onPress }: CardProps) {
  const heading = title && (
    <div className="brutal-card__head" data-ss-card-head="">
      <h3 className="brutal-card__title">
        {onPress ? (
          <RButton className="brutal-card__press" onPress={onPress}>
            {title}
          </RButton>
        ) : (
          title
        )}
      </h3>
      {subtitle && <p className="brutal-card__subtitle">{subtitle}</p>}
      {headerAction && <div data-ss-card-action="">{headerAction}</div>}
    </div>
  );
  return (
    <article className={cx('brutal-card', `brutal-card--${variant}`, onPress && 'brutal-card--press')}>
      {!title && onPress && <RButton className="brutal-card__press brutal-card__press--bare" aria-label={subtitle ?? 'Open'} onPress={onPress} />}
      {variant === 'filled' && heading}
      {media && <div className="brutal-card__media">{media}</div>}
      {variant !== 'filled' && heading}
      {children && <div className="brutal-card__body">{children}</div>}
      {actions && <div className="brutal-card__actions">{actions}</div>}
    </article>
  );
}

/* --------------------------------------------------------------- Accordion */
function Accordion({ items, allowsMultipleExpanded, defaultExpandedKeys }: AccordionProps) {
  return (
    <DisclosureGroup
      className="brutal-acc"
      allowsMultipleExpanded={allowsMultipleExpanded}
      defaultExpandedKeys={defaultExpandedKeys}
    >
      {items.map((it) => (
        <Disclosure key={it.id} id={it.id} isDisabled={it.isDisabled} className="brutal-acc__item">
          <Heading level={3} className="brutal-acc__heading">
            <RButton slot="trigger" className="brutal-acc__trigger">
              <span className="brutal-acc__title">{it.title}</span>
              <span className="brutal-acc__toggle" aria-hidden />
            </RButton>
          </Heading>
          <DisclosurePanel className="brutal-acc__panel">
            <div className="brutal-acc__content">{it.content}</div>
          </DisclosurePanel>
        </Disclosure>
      ))}
    </DisclosureGroup>
  );
}

/* ------------------------------------------------------------------ Avatar */
function Face({ name, src }: { name: string; src?: string }) {
  const [broken, setBroken] = useState(false);
  if (src && !broken) return <img className="brutal-avatar__img" src={src} alt={name} onError={() => setBroken(true)} />;
  return (
    <span className="brutal-avatar__initials" role="img" aria-label={name}>
      {initials(name)}
    </span>
  );
}

function Avatar({ name, src, size = 'md', status, shape = 'circle' }: AvatarProps) {
  return (
    <span className={cx('brutal-avatar', `brutal-avatar--${size}`)} data-shape={shape} data-c={colorSlot(name)}>
      <Face name={name} src={src} />
      {status && <span className="brutal-avatar__status" data-status={status} role="img" aria-label={status} />}
    </span>
  );
}

function AvatarGroup({ people, max = 4, size = 'md', shape = 'circle' }: AvatarGroupProps) {
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  return (
    <div className={cx('brutal-avatars', `brutal-avatars--${size}`)} data-shape={shape} role="group" aria-label={`${people.length} people`}>
      {shown.map((p, i) => (
        <span key={`${p.name}${i}`} className={cx('brutal-avatar', `brutal-avatar--${size}`)} data-shape={shape} data-c={colorSlot(p.name)} style={{ zIndex: shown.length - i }}>
          <Face name={p.name} src={p.src} />
        </span>
      ))}
      {rest > 0 && (
        <span className={cx('brutal-avatar', 'brutal-avatar--more', `brutal-avatar--${size}`)} data-shape={shape} aria-label={`${rest} more`}>
          <span className="brutal-avatar__initials">+{rest}</span>
        </span>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------- Badge */
function Badge({ children, tone = 'neutral', max = 99 }: BadgeProps) {
  const content = typeof children === 'number' && children > max ? `${max}+` : children;
  const dot = children === undefined || children === null || children === false;
  return (
    <span className={cx('brutal-badge', `brutal-badge--${tone}`, dot && 'brutal-badge--dot')}>
      {!dot && content}
    </span>
  );
}

/* ---------------------------------------------------------------- TagGroup */
function TagGroup({
  label,
  items,
  selectionMode = 'none',
  selectedKeys,
  defaultSelectedKeys,
  onSelectionChange,
  onRemove,
}: TagGroupProps) {
  return (
    <RTagGroup
      className="brutal-tags"
      aria-label={label ? undefined : 'Tags'}
      selectionMode={selectionMode}
      selectedKeys={selectedKeys}
      defaultSelectedKeys={defaultSelectedKeys}
      onSelectionChange={onSelectionChange}
      onRemove={onRemove}
    >
      {label && <Label className="brutal-label">{label}</Label>}
      <TagList className="brutal-tags__list">
        {items.map((it) => (
          <Tag key={it.id} id={it.id} textValue={it.label} className="brutal-tag">
            {({ allowsRemoving }) => (
              <>
                {it.icon && <span className="brutal-tag__icon">{it.icon}</span>}
                <span>{it.label}</span>
                {allowsRemoving && (
                  <RButton slot="remove" className="brutal-tag__remove">
                    ×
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
  return <RSeparator orientation={orientation} className={cx('brutal-sep', isInset && 'brutal-sep--inset')} />;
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
