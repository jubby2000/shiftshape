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
import { Icon, useLayout } from '@shiftshape/core';
import type {
  AccordionProps,
  AvatarGroupProps,
  AvatarProps,
  BadgeProps,
  CardProps,
  Key,
  ListProps,
  Selection,
  SeparatorProps,
  TableColumn,
  TableProps,
  TagGroupProps,
  ThemeComponents,
  TreeNode,
  TreeProps,
} from '@shiftshape/core';
import { cx } from '../lib/parts';
import { layerOf } from '../lib/layers';
import { colorSlot, initials } from '../lib/data-display-person';
import { ArrowRight, ArrowUp, ArrowsVertical, Caret, CheckBox, ChevronDown, Close } from '../lib/data-display-icons';

// Carbon: Table, List, Tree, Card, Accordion, Avatar, AvatarGroup, Badge, TagGroup, Separator.
// Styles in ../styles/data-display.css.
//
//   Table      DataTable. density compact / regular / spacious -> row size sm 32 / lg 48 / xl 64 (xs 24 and md 40 exist in CSS).
//              A blue batch-actions bar shows above the table while rows are selected.
//   List       StructuredList (header row, hairline rows, radio / checkbox marker when selectable).
//   Tree       TreeView (32px nodes, caret toggle, 4px interactive bar on the selected node).
//   Card       Tile: layer colour, square, 16px padding. onPress makes it a clickable tile (arrow at the end).
//              elevated = tile, filled = layer-accent tile, outlined = 1px border-subtle on the page.
//   Accordion  Accordion (40px headings, chevron at the end, hairline rules).
//   Avatar     Carbon user avatar, circular, categorical fill + initials. Status dot at the bottom end.
//   Badge      Tag. neutral gray, accent blue, positive green, critical red, warning yellow (an extension).
//   TagGroup   Tag: plain, selectable (single/multiple) or dismissible (onRemove).

/** Same markup and classes as the Checkbox in selection.tsx, so selection.css styles it. */
function CheckSlot() {
  return (
    <RCheckbox slot="selection" className="carbon-check carbon-check--bare">
      <CheckBox />
    </RCheckbox>
  );
}

/* ------------------------------------------------------------------- Table */
const rowSize = { compact: 'sm', regular: 'lg', spacious: 'xl' } as const;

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
  const [inner, setInner] = useState<Selection>(new Set());
  const selection = selectedKeys ?? inner;
  const change = (k: Selection) => {
    setInner(k);
    onSelectionChange?.(k);
  };
  const count = selection === 'all' ? rows.length : selection.size;

  const header = (c: TableColumn<T>) => (
    <Column
      key={c.id}
      id={c.id}
      isRowHeader={c.isRowHeader}
      allowsSorting={c.allowsSorting}
      {...(resizable ? { defaultWidth: c.width, minWidth: 64 } : { width: c.width })}
      className="carbon-table__th"
      data-align={c.align ?? 'start'}
    >
      {({ allowsSorting, sortDirection }) => (
        <div className="carbon-table__thin">
          <span className="carbon-table__title">{c.title}</span>
          {allowsSorting && (
            <span className="carbon-table__sort" data-dir={sortDirection ?? 'none'} aria-hidden>
              {sortDirection ? <ArrowUp /> : <ArrowsVertical />}
            </span>
          )}
          {resizable && <ColumnResizer className="carbon-table__resizer" />}
        </div>
      )}
    </Column>
  );

  const table = (
    <RTable
      aria-label={ariaLabel}
      className="carbon-table"
      data-size={rowSize[density]}
      data-mode={selectionMode}
      selectionMode={selectionMode}
      selectedKeys={selection}
      onSelectionChange={change}
      sortDescriptor={sortDescriptor}
      onSortChange={onSortChange}
      onRowAction={onRowAction ? (k) => onRowAction(k as Key) : undefined}
    >
      <TableHeader className="carbon-table__head">
        {selectionMode !== 'none' && (
          <Column id="__sel" width={40} minWidth={40} maxWidth={40} className="carbon-table__th carbon-table__sel">
            {selectionMode === 'multiple' ? <CheckSlot /> : null}
          </Column>
        )}
        {columns.map(header)}
      </TableHeader>
      <TableBody
        items={rows}
        renderEmptyState={() => <div className="carbon-table__empty">{emptyState ?? 'No data'}</div>}
      >
        {(row) => (
          <Row id={row.id} className="carbon-table__row" href={rowHref?.(row)} data-ss-row-tone={rowTone?.(row)}>
            {selectionMode !== 'none' && (
              <Cell className="carbon-table__td carbon-table__sel">
                <CheckSlot />
              </Cell>
            )}
            {columns.map((c) => (
              <Cell key={c.id} className="carbon-table__td" data-align={c.align ?? 'start'}>
                {c.accessor(row)}
              </Cell>
            ))}
          </Row>
        )}
      </TableBody>
    </RTable>
  );

  return (
    <div className="carbon-table-root">
      {selectionMode !== 'none' && count > 0 && (
        <div className="carbon-batch" role="status">
          <span className="carbon-batch__summary">
            {count} {count === 1 ? 'item' : 'items'} selected
          </span>
          <RButton className="carbon-batch__cancel" onPress={() => change(new Set())}>
            Cancel
          </RButton>
        </div>
      )}
      {resizable ? (
        <ResizableTableContainer className="carbon-table-wrap">{table}</ResizableTableContainer>
      ) : (
        <div className="carbon-table-wrap">{table}</div>
      )}
    </div>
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
    <div className={cx('carbon-list', `carbon-list--${variant}`)}>
      {header && <div className="carbon-list__header">{header}</div>}
      <ListBox
        aria-label={ariaLabel}
        className="carbon-list__box"
        selectionMode={selectionMode}
        selectedKeys={selectedKeys}
        onSelectionChange={onSelectionChange}
        onAction={onAction ? (k) => onAction(k as Key) : undefined}
      >
        {items.map((it) => (
          <ListBoxItem key={it.id} id={it.id} textValue={it.title} href={it.href} isDisabled={it.isDisabled} className="carbon-list__item">
            {({ isSelected }) => (
              <>
                {selectionMode !== 'none' && (
                  <span className="carbon-check carbon-list__mark" data-mode={selectionMode} data-selected={isSelected || undefined} aria-hidden>
                    <CheckBox />
                  </span>
                )}
                {it.leading && <span className="carbon-list__lead">{it.leading}</span>}
                <span className="carbon-list__text">
                  <Text slot="label" className="carbon-list__title">
                    {it.title}
                  </Text>
                  {it.subtitle && (
                    <Text slot="description" className="carbon-list__sub">
                      {it.subtitle}
                    </Text>
                  )}
                </span>
                {it.trailing && <span className="carbon-list__trail" data-ss-list-trailing="">{it.trailing}</span>}
                {it.hasChevron && (
                  <span className="carbon-list__chev" aria-hidden>
                    <Icon name="chevronEnd" size={16} />
                  </span>
                )}
              </>
            )}
          </ListBoxItem>
        ))}
      </ListBox>
      {footer && <div className="carbon-list__footer">{footer}</div>}
    </div>
  );
}

/* -------------------------------------------------------------------- Tree */
function renderNode(n: TreeNode): ReactNode {
  return (
    <TreeItem key={n.id} id={n.id} textValue={n.label} className="carbon-tree__item">
      <TreeItemContent>
        {({ hasChildItems, isExpanded, selectionMode, level }) => (
          <div className="carbon-tree__row" style={{ '--_lvl': level - 1 } as CSSProperties} data-expanded={isExpanded || undefined}>
            {selectionMode === 'multiple' && <CheckSlot />}
            {hasChildItems ? (
              <RButton slot="chevron" className="carbon-tree__toggle">
                <Caret />
              </RButton>
            ) : (
              <span className="carbon-tree__toggle carbon-tree__toggle--leaf" aria-hidden />
            )}
            {n.icon && <span className="carbon-tree__icon">{n.icon}</span>}
            <span className="carbon-tree__label">{n.label}</span>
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
      className="carbon-tree"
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
  const { n, ctx } = layerOf(useLayout().depth);
  const heading = title && (
    <div className="carbon-card__head" data-ss-card-head="">
      <h3 className="carbon-card__title">
        {onPress ? (
          <RButton className="carbon-card__press" onPress={onPress}>
            {title}
          </RButton>
        ) : (
          title
        )}
      </h3>
      {subtitle && <p className="carbon-card__subtitle">{subtitle}</p>}
      {headerAction && <div data-ss-card-action="">{headerAction}</div>}
    </div>
  );
  return (
    <article
      className={cx('carbon-card', `carbon-card--${variant}`, onPress && 'carbon-card--press')}
      data-cds-layer={ctx}
      style={{ '--cds-surface-n': `var(--cds-layer-0${n})`, '--cds-surface-accent': `var(--cds-layer-accent-0${n})` } as CSSProperties}
    >
      {!title && onPress && <RButton className="carbon-card__press carbon-card__press--bare" aria-label={subtitle ?? 'Open'} onPress={onPress} />}
      {media && <div className="carbon-card__media">{media}</div>}
      {heading}
      {children && <div className="carbon-card__body">{children}</div>}
      {actions && <div className="carbon-card__actions">{actions}</div>}
      {onPress && (
        <span className="carbon-card__arrow" aria-hidden>
          <ArrowRight />
        </span>
      )}
    </article>
  );
}

/* --------------------------------------------------------------- Accordion */
function Accordion({ items, allowsMultipleExpanded, defaultExpandedKeys }: AccordionProps) {
  return (
    <DisclosureGroup className="carbon-acc" allowsMultipleExpanded={allowsMultipleExpanded} defaultExpandedKeys={defaultExpandedKeys}>
      {items.map((it) => (
        <Disclosure key={it.id} id={it.id} isDisabled={it.isDisabled} className="carbon-acc__item">
          <Heading level={3} className="carbon-acc__heading">
            <RButton slot="trigger" className="carbon-acc__trigger">
              <span className="carbon-acc__title">{it.title}</span>
              <span className="carbon-acc__chev" aria-hidden>
                <ChevronDown />
              </span>
            </RButton>
          </Heading>
          <DisclosurePanel className="carbon-acc__panel">
            <div className="carbon-acc__content">{it.content}</div>
          </DisclosurePanel>
        </Disclosure>
      ))}
    </DisclosureGroup>
  );
}

/* ------------------------------------------------------------------ Avatar */
function Face({ name, src }: { name: string; src?: string }) {
  const [broken, setBroken] = useState(false);
  if (src && !broken) return <img className="carbon-avatar__img" src={src} alt={name} onError={() => setBroken(true)} />;
  return (
    <span className="carbon-avatar__initials" role="img" aria-label={name}>
      {initials(name)}
    </span>
  );
}

function Avatar({ name, src, size = 'md', status, shape = 'circle' }: AvatarProps) {
  return (
    <span className={cx('carbon-avatar', `carbon-avatar--${size}`)} data-shape={shape} data-c={colorSlot(name)}>
      <Face name={name} src={src} />
      {status && <span className="carbon-avatar__status" data-status={status} role="img" aria-label={status} />}
    </span>
  );
}

function AvatarGroup({ people, max = 4, size = 'md', shape = 'circle' }: AvatarGroupProps) {
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  return (
    <div className="carbon-avatars" role="group" aria-label={`${people.length} people`}>
      {shown.map((p, i) => (
        <span
          key={`${p.name}${i}`}
          className={cx('carbon-avatar', `carbon-avatar--${size}`)}
          data-shape={shape}
          data-c={colorSlot(p.name)}
          style={{ zIndex: shown.length - i }}
        >
          <Face name={p.name} src={p.src} />
        </span>
      ))}
      {rest > 0 && (
        <span className={cx('carbon-avatar', 'carbon-avatar--more', `carbon-avatar--${size}`)} data-shape={shape} aria-label={`${rest} more`}>
          <span className="carbon-avatar__initials">+{rest}</span>
        </span>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------- Badge */
const tagColor: Record<NonNullable<BadgeProps['tone']>, string> = {
  neutral: 'gray',
  accent: 'blue',
  positive: 'green',
  warning: 'yellow',
  critical: 'red',
};

function Badge({ children, tone = 'neutral', max = 99 }: BadgeProps) {
  const content = typeof children === 'number' && children > max ? `${max}+` : children;
  const dot = children === undefined || children === null || children === false;
  return (
    <span className={cx('carbon-tag', 'carbon-tag--sm', dot && 'carbon-tag--dot')} data-color={tagColor[tone]}>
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
      className="carbon-tags"
      aria-label={label ? undefined : 'Tags'}
      selectionMode={selectionMode}
      selectedKeys={selectedKeys}
      defaultSelectedKeys={defaultSelectedKeys}
      onSelectionChange={onSelectionChange}
      onRemove={onRemove}
    >
      {label && <Label className="carbon-label">{label}</Label>}
      <TagList className="carbon-tags__list">
        {items.map((it) => (
          <Tag key={it.id} id={it.id} textValue={it.label} className="carbon-tag" data-color="gray">
            {({ allowsRemoving }) => (
              <>
                {it.icon && <span className="carbon-tag__icon">{it.icon}</span>}
                <span className="carbon-tag__text">{it.label}</span>
                {allowsRemoving && (
                  <RButton slot="remove" className="carbon-tag__remove">
                    <Close />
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
  return <RSeparator orientation={orientation} className={cx('carbon-sep', isInset && 'carbon-sep--inset')} />;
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
