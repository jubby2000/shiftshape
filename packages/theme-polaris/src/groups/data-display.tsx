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
  type Selection,
} from 'react-aria-components';
import { Icon, radius as radiusVar, space, useLayout } from '@shiftshape/core';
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
import { concentric } from '../lib/layout-parts';
import { colorSlot, initials } from '../lib/data-display-person';

// Polaris: Table (IndexTable), List (ResourceList), Tree, Card, Accordion (Collapsible), Avatar,
// AvatarGroup, Badge, TagGroup (Tag), Separator (Divider). Styles in ../styles/data-display.css.

/** Same markup as the Checkbox in selection.tsx, so selection.css styles it. */
function Mark() {
  return (
    <span className="polaris-check__box" aria-hidden>
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path className="polaris-check__tick" d="M3.8 8.4l2.6 2.6 5.8-6" />
        <path className="polaris-check__dash" d="M4.2 8h7.6" />
      </svg>
    </span>
  );
}
function CheckSlot() {
  return (
    <RCheckbox slot="selection" className="polaris-check polaris-check--bare">
      <Mark />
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
  const [own, setOwn] = useState<Selection>(new Set());
  const sel = selectedKeys ?? own;
  const count = sel === 'all' ? rows.length : sel.size;
  const change = (k: Selection) => {
    setOwn(k);
    onSelectionChange?.(k);
  };
  const header = (c: TableColumn<T>) => (
    <Column
      key={c.id}
      id={c.id}
      isRowHeader={c.isRowHeader}
      allowsSorting={c.allowsSorting}
      {...(resizable ? { defaultWidth: c.width, minWidth: 64 } : { width: c.width })}
      className="polaris-table__th"
      data-align={c.align ?? 'start'}
    >
      {({ allowsSorting, sortDirection }) => (
        <div className="polaris-table__thin">
          <span className="polaris-table__title">{c.title}</span>
          {allowsSorting && (
            <span className="polaris-table__sort" data-dir={sortDirection ?? 'none'} aria-hidden>
              <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                {sortDirection === 'descending' ? <path d="M10 5v10M6 11l4 4 4-4" /> : <path d="M10 15V5M6 9l4-4 4 4" />}
              </svg>
            </span>
          )}
          {resizable && <ColumnResizer className="polaris-table__resizer" />}
        </div>
      )}
    </Column>
  );

  const table = (
    <RTable
      aria-label={ariaLabel}
      className="polaris-table"
      data-density={density}
      selectionMode={selectionMode}
      selectedKeys={selectedKeys}
      onSelectionChange={change}
      sortDescriptor={sortDescriptor}
      onSortChange={onSortChange}
      onRowAction={onRowAction ? (k) => onRowAction(k as Key) : undefined}
    >
      <TableHeader className="polaris-table__head">
        {selectionMode !== 'none' && (
          <Column key="__sel" id="__sel" width={44} minWidth={44} maxWidth={44} className="polaris-table__th polaris-table__sel">
            {selectionMode === 'multiple' ? <CheckSlot /> : null}
          </Column>
        )}
        {columns.map(header)}
      </TableHeader>
      <TableBody items={rows} renderEmptyState={() => <div className="polaris-table__empty">{emptyState ?? 'Nothing here.'}</div>}>
        {(row) => (
          <Row id={row.id} className="polaris-table__row" href={rowHref?.(row)} data-ss-row-tone={rowTone?.(row)}>
            {selectionMode !== 'none' && (
              <Cell className="polaris-table__td polaris-table__sel">
                <CheckSlot />
              </Cell>
            )}
            {columns.map((c) => (
              <Cell key={c.id} className="polaris-table__td" data-align={c.align ?? 'start'}>
                {c.accessor(row)}
              </Cell>
            ))}
          </Row>
        )}
      </TableBody>
    </RTable>
  );

  return (
    <div className="polaris-table-wrap" data-density={density}>
      {selectionMode === 'multiple' && count > 0 && (
        // BulkActions look: the header row's content is replaced by "N selected" (the select-all box stays).
        <div className="polaris-table__bulk">
          <span className="polaris-table__bulk-count">{count} selected</span>
          <RButton className="polaris-table__bulk-clear" onPress={() => change(new Set())}>
            Clear selection
          </RButton>
        </div>
      )}
      {resizable ? <ResizableTableContainer className="polaris-table-scroll">{table}</ResizableTableContainer> : <div className="polaris-table-scroll">{table}</div>}
    </div>
  );
}

/* -------------------------------------------------------------------- List */
function List({ 'aria-label': ariaLabel, items, selectionMode = 'none', selectedKeys, onSelectionChange, onAction, variant = 'plain', header, footer }: ListProps) {
  return (
    <div className={cx('polaris-list', `polaris-list--${variant}`)}>
      {header && <div className="polaris-list__header">{header}</div>}
      <ListBox
        aria-label={ariaLabel}
        className="polaris-list__box"
        selectionMode={selectionMode}
        selectedKeys={selectedKeys}
        onSelectionChange={onSelectionChange}
        onAction={onAction ? (k) => onAction(k as Key) : undefined}
      >
        {items.map((it) => (
          <ListBoxItem key={it.id} id={it.id} textValue={it.title} href={it.href} isDisabled={it.isDisabled} className="polaris-list__item">
            {({ isSelected }) => (
              <>
                {selectionMode === 'multiple' && (
                  <span className="polaris-check polaris-list__check" data-selected={isSelected || undefined} aria-hidden>
                    <Mark />
                  </span>
                )}
                {it.leading && <span className="polaris-list__lead">{it.leading}</span>}
                <span className="polaris-list__text">
                  <Text slot="label" className="polaris-list__title">
                    {it.title}
                  </Text>
                  {it.subtitle && (
                    <Text slot="description" className="polaris-list__sub">
                      {it.subtitle}
                    </Text>
                  )}
                </span>
                {it.trailing && <span className="polaris-list__trail" data-ss-list-trailing="">{it.trailing}</span>}
                {it.hasChevron && (
                  <span className="polaris-list__chev" aria-hidden>
                    <Icon name="chevronEnd" size={20} />
                  </span>
                )}
              </>
            )}
          </ListBoxItem>
        ))}
      </ListBox>
      {footer && <div className="polaris-list__footer">{footer}</div>}
    </div>
  );
}

/* -------------------------------------------------------------------- Tree */
function renderNode(n: TreeNode): ReactNode {
  return (
    <TreeItem key={n.id} id={n.id} textValue={n.label} className="polaris-tree__item">
      <TreeItemContent>
        {({ hasChildItems, isExpanded, selectionMode, level }) => (
          <div className="polaris-tree__row" style={{ ['--_lvl' as string]: level - 1 } as CSSProperties}>
            {selectionMode === 'multiple' && <CheckSlot />}
            {hasChildItems ? (
              <RButton slot="chevron" className="polaris-tree__chev" data-expanded={isExpanded || undefined}>
                <Icon name="chevronEnd" size={16} />
              </RButton>
            ) : (
              <span className="polaris-tree__chev polaris-tree__chev--leaf" aria-hidden />
            )}
            {n.icon && <span className="polaris-tree__icon">{n.icon}</span>}
            <span className="polaris-tree__label">{n.label}</span>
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
      className="polaris-tree"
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
// Polaris Card: bg-surface, radius 300, shadow-100 + bevel (same as Surface raised). Each section carries
// the padding so media can run edge to edge. variant: elevated = card, outlined = flat 1px border,
// filled = the sunken surface-secondary well.
function Card({ children, title, subtitle, media, actions, headerAction, variant = 'elevated', onPress }: CardProps) {
  const depth = useLayout().depth;
  const pad = space(depth <= 1 ? 'lg' : depth === 2 ? 'md' : 'sm');
  const style: CSSProperties = concentric({
    parentDepth: depth,
    padding: pad,
    fallback: radiusVar('lg'),
    reads: true,
    exports: true,
  });
  const heading = title && (
    <div className="polaris-card__head" data-ss-card-head="">
      <h3 className="polaris-card__title">
        {onPress ? (
          <RButton className="polaris-card__press" onPress={onPress}>
            {title}
          </RButton>
        ) : (
          title
        )}
      </h3>
      {subtitle && <p className="polaris-card__subtitle">{subtitle}</p>}
      {headerAction && <div data-ss-card-action="">{headerAction}</div>}
    </div>
  );
  return (
    <article className={cx('polaris-card', `polaris-card--${variant}`, onPress && 'polaris-card--press')} style={style}>
      {!title && onPress && <RButton className="polaris-card__press polaris-card__press--bare" aria-label={subtitle ?? 'Open'} onPress={onPress} />}
      {media && <div className="polaris-card__media">{media}</div>}
      {heading}
      {children && <div className="polaris-card__body">{children}</div>}
      {actions && <div className="polaris-card__actions">{actions}</div>}
    </article>
  );
}

/* --------------------------------------------------------------- Accordion */
function Accordion({ items, allowsMultipleExpanded, defaultExpandedKeys }: AccordionProps) {
  return (
    <DisclosureGroup className="polaris-acc" allowsMultipleExpanded={allowsMultipleExpanded} defaultExpandedKeys={defaultExpandedKeys}>
      {items.map((it) => (
        <Disclosure key={it.id} id={it.id} isDisabled={it.isDisabled} className="polaris-acc__item">
          <Heading level={3} className="polaris-acc__heading">
            <RButton slot="trigger" className="polaris-acc__trigger">
              <span className="polaris-acc__title">{it.title}</span>
              <span className="polaris-acc__toggle" aria-hidden>
                <Icon name="chevronDown" size={20} />
              </span>
            </RButton>
          </Heading>
          <DisclosurePanel className="polaris-acc__panel">
            <div className="polaris-acc__content">{it.content}</div>
          </DisclosurePanel>
        </Disclosure>
      ))}
    </DisclosureGroup>
  );
}

/* ------------------------------------------------------------------ Avatar */
function Face({ name, src }: { name: string; src?: string }) {
  const [broken, setBroken] = useState(false);
  if (src && !broken) return <img className="polaris-avatar__img" src={src} alt={name} onError={() => setBroken(true)} />;
  return (
    <span className="polaris-avatar__initials" role="img" aria-label={name}>
      {initials(name)}
    </span>
  );
}

function Avatar({ name, src, size = 'md', status, shape = 'circle' }: AvatarProps) {
  return (
    <span className={cx('polaris-avatar', `polaris-avatar--${size}`)} data-shape={shape} data-c={colorSlot(name)}>
      <Face name={name} src={src} />
      {status && <span className="polaris-avatar__status" data-status={status} role="img" aria-label={status} />}
    </span>
  );
}

function AvatarGroup({ people, max = 4, size = 'md', shape = 'circle' }: AvatarGroupProps) {
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  return (
    <div className={cx('polaris-avatars', `polaris-avatars--${size}`)} data-shape={shape} role="group" aria-label={`${people.length} people`}>
      {shown.map((p, i) => (
        <span key={`${p.name}${i}`} className={cx('polaris-avatar', `polaris-avatar--${size}`)} data-shape={shape} data-c={colorSlot(p.name)} style={{ zIndex: shown.length - i }}>
          <Face name={p.name} src={p.src} />
        </span>
      ))}
      {rest > 0 && (
        <span className={cx('polaris-avatar', 'polaris-avatar--more', `polaris-avatar--${size}`)} data-shape={shape} aria-label={`${rest} more`}>
          <span className="polaris-avatar__initials">+{rest}</span>
        </span>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------- Badge */
// Polaris Badge: tone fills, pill. With no content it is the progress "complete" marker: a filled dot.
function Badge({ children, tone = 'neutral', max = 99 }: BadgeProps) {
  const content = typeof children === 'number' && children > max ? `${max}+` : children;
  const dot = children === undefined || children === null || children === false;
  return <span className={cx('polaris-badge', `polaris-badge--${tone}`, dot && 'polaris-badge--dot')}>{!dot && content}</span>;
}

/* ---------------------------------------------------------------- TagGroup */
function TagGroup({ label, items, selectionMode = 'none', selectedKeys, defaultSelectedKeys, onSelectionChange, onRemove }: TagGroupProps) {
  return (
    <RTagGroup
      className="polaris-tags"
      aria-label={label ? undefined : 'Tags'}
      selectionMode={selectionMode}
      selectedKeys={selectedKeys}
      defaultSelectedKeys={defaultSelectedKeys}
      onSelectionChange={onSelectionChange}
      onRemove={onRemove}
    >
      {label && <Label className="polaris-label">{label}</Label>}
      <TagList className="polaris-tags__list">
        {items.map((it) => (
          <Tag key={it.id} id={it.id} textValue={it.label} className="polaris-tag">
            {({ allowsRemoving }) => (
              <>
                {it.icon && <span className="polaris-tag__icon">{it.icon}</span>}
                <span className="polaris-tag__text">{it.label}</span>
                {allowsRemoving && (
                  <RButton slot="remove" className="polaris-tag__remove">
                    <Icon name="close" size={12} />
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
  return <RSeparator orientation={orientation} className={cx('polaris-sep', isInset && 'polaris-sep--inset')} />;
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
