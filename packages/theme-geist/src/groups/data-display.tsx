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
  SeparatorProps,
  TableColumn,
  TableProps,
  TagGroupProps,
  ThemeComponents,
  TreeNode,
  TreeProps,
} from '@shiftshape/core';
import { cx } from '../lib/parts';
import { concentric } from '../lib/layout-concentric';
import { hueOf } from '../lib/data-display-person';

// Geist: Table, List, Tree, Card, Accordion (= Geist Collapse), Avatar, AvatarGroup, Badge,
// TagGroup (= Geist pills), Separator. Styles in ../styles/data-display.css.

/** Same markup and classes as the Geist Checkbox in selection.tsx, so selection.css styles it. */
function CheckSlot() {
  return (
    <RCheckbox slot="selection" className="geist-check geist-check--bare">
      <span className="geist-check__box" aria-hidden>
        <svg viewBox="0 0 16 16" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path className="geist-check__tick" d="M4 8.4l2.6 2.6L12 5.4" />
          <path className="geist-check__dash" d="M4.5 8h7" />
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
      className="geist-table__th"
      data-align={c.align ?? 'start'}
    >
      {({ allowsSorting, sortDirection }) => (
        <div className="geist-table__thin">
          <span className="geist-table__title">{c.title}</span>
          {allowsSorting && (
            <svg className="geist-table__sort" data-dir={sortDirection ?? 'none'} viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden>
              <path d="M4 6.25L8 2.5l4 3.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="geist-table__sort-up" />
              <path d="M4 9.75l4 3.75 4-3.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="geist-table__sort-down" />
            </svg>
          )}
          {resizable && <ColumnResizer className="geist-table__resizer" />}
        </div>
      )}
    </Column>
  );

  const table = (
    <RTable
      aria-label={ariaLabel}
      className="geist-table"
      data-density={density}
      selectionMode={selectionMode}
      selectedKeys={selectedKeys}
      onSelectionChange={onSelectionChange}
      sortDescriptor={sortDescriptor}
      onSortChange={onSortChange}
      onRowAction={onRowAction ? (k) => onRowAction(k as Key) : undefined}
    >
      <TableHeader className="geist-table__head">
        {selectionMode !== 'none' && (
          <Column key="__sel" id="__sel" width={44} minWidth={44} maxWidth={44} className="geist-table__th geist-table__sel">
            {selectionMode === 'multiple' ? <CheckSlot /> : null}
          </Column>
        )}
        {columns.map(header)}
      </TableHeader>
      <TableBody items={rows} renderEmptyState={() => <div className="geist-table__empty">{emptyState ?? 'No results.'}</div>}>
        {(row) => (
          <Row
            id={row.id}
            className={cx('geist-table__row', (onRowAction || rowHref?.(row)) && 'geist-table__row--action')}
            href={rowHref?.(row)}
            data-ss-row-tone={rowTone?.(row)}
          >
            {selectionMode !== 'none' && (
              <Cell className="geist-table__td geist-table__sel">
                <CheckSlot />
              </Cell>
            )}
            {columns.map((c) => (
              <Cell key={c.id} className="geist-table__td" data-align={c.align ?? 'start'}>
                {c.accessor(row)}
              </Cell>
            ))}
          </Row>
        )}
      </TableBody>
    </RTable>
  );

  return resizable ? (
    <ResizableTableContainer className="geist-table-wrap">{table}</ResizableTableContainer>
  ) : (
    <div className="geist-table-wrap">{table}</div>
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
    <div className={cx('geist-list', `geist-list--${variant}`)}>
      {header && <div className="geist-list__header">{header}</div>}
      <ListBox
        aria-label={ariaLabel}
        className="geist-list__box"
        selectionMode={selectionMode}
        selectedKeys={selectedKeys}
        onSelectionChange={onSelectionChange}
        onAction={onAction ? (k) => onAction(k as Key) : undefined}
      >
        {items.map((it) => (
          <ListBoxItem key={it.id} id={it.id} textValue={it.title} href={it.href} isDisabled={it.isDisabled} className="geist-list__item">
            {it.leading && <span className="geist-list__lead">{it.leading}</span>}
            <span className="geist-list__text">
              <Text slot="label" className="geist-list__title">
                {it.title}
              </Text>
              {it.subtitle && (
                <Text slot="description" className="geist-list__sub">
                  {it.subtitle}
                </Text>
              )}
            </span>
            {it.trailing && <span className="geist-list__trail" data-ss-list-trailing="">{it.trailing}</span>}
            {it.hasChevron && (
              <span className="geist-list__chev" aria-hidden>
                <Icon name="chevronEnd" size={16} />
              </span>
            )}
          </ListBoxItem>
        ))}
      </ListBox>
      {footer && <div className="geist-list__footer">{footer}</div>}
    </div>
  );
}

/* -------------------------------------------------------------------- Tree */
function renderNode(n: TreeNode): ReactNode {
  return (
    <TreeItem key={n.id} id={n.id} textValue={n.label} className="geist-tree__item">
      <TreeItemContent>
        {({ hasChildItems, isExpanded, selectionMode, level }) => (
          <div className="geist-tree__row" style={{ '--lvl': level - 1 } as CSSProperties}>
            {selectionMode === 'multiple' && <CheckSlot />}
            {hasChildItems ? (
              <RButton slot="chevron" className="geist-tree__chev" data-expanded={isExpanded || undefined}>
                <Icon name="chevronEnd" size={16} />
              </RButton>
            ) : (
              <span className="geist-tree__chev geist-tree__chev--leaf" aria-hidden />
            )}
            {n.icon && <span className="geist-tree__icon">{n.icon}</span>}
            <span className="geist-tree__label">{n.label}</span>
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
      className="geist-tree"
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
// Materials (vercel.com/geist/materials): elevated = material-medium (12px, ring + 2px/8px shadow),
// outlined = material-base (ring only), filled = gray-100 well with an inset ring.
// The footer (actions) is a gray-100 strip with a top rule, as in the Vercel dashboard's cards.
const cardPad = ['24px', '16px', '12px'];

function Card({ children, title, subtitle, media, actions, headerAction, variant = 'elevated', onPress }: CardProps) {
  const parent = useLayout();
  const pad = cardPad[Math.min(parent.depth, 2)] ?? '12px';
  const style = concentric({
    parentDepth: parent.depth,
    fallback: 'var(--geist-material-medium-radius)',
    padding: pad,
  });
  const heading = title && (
    <div className="geist-card__head" data-ss-card-head="">
      <h3 className="geist-card__title">
        {onPress ? (
          <RButton className="geist-card__press" onPress={onPress}>
            {title}
          </RButton>
        ) : (
          title
        )}
      </h3>
      {subtitle && <p className="geist-card__subtitle">{subtitle}</p>}
      {headerAction && <div data-ss-card-action="">{headerAction}</div>}
    </div>
  );
  return (
    <article className={cx('geist-card', `geist-card--${variant}`, onPress && 'geist-card--press')} style={style}>
      {!title && onPress && <RButton className="geist-card__press geist-card__press--bare" aria-label={subtitle ?? 'Open'} onPress={onPress} />}
      {media && <div className="geist-card__media">{media}</div>}
      {heading}
      {!title && subtitle && <p className="geist-card__subtitle geist-card__head">{subtitle}</p>}
      {children && <div className="geist-card__body">{children}</div>}
      {actions && <div className="geist-card__actions">{actions}</div>}
    </article>
  );
}

/* --------------------------------------------------------------- Accordion */
function Accordion({ items, allowsMultipleExpanded, defaultExpandedKeys }: AccordionProps) {
  return (
    <DisclosureGroup className="geist-acc" allowsMultipleExpanded={allowsMultipleExpanded} defaultExpandedKeys={defaultExpandedKeys}>
      {items.map((it) => (
        <Disclosure key={it.id} id={it.id} isDisabled={it.isDisabled} className="geist-acc__item">
          <Heading level={3} className="geist-acc__heading">
            <RButton slot="trigger" className="geist-acc__trigger">
              <span className="geist-acc__title">{it.title}</span>
              <svg className="geist-acc__chev" viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden>
                <path d="M3.75 6l4.25 4.25L12.25 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </RButton>
          </Heading>
          <DisclosurePanel className="geist-acc__panel">
            <div className="geist-acc__content">{it.content}</div>
          </DisclosurePanel>
        </Disclosure>
      ))}
    </DisclosureGroup>
  );
}

/* ------------------------------------------------------------------ Avatar */
// Geist's Avatar shows the image, or a deterministic gradient from the name when there is none.
function Face({ name, src }: { name: string; src?: string }) {
  const [broken, setBroken] = useState(false);
  if (src && !broken) return <img className="geist-avatar__img" src={src} alt={name} onError={() => setBroken(true)} />;
  return <span className="geist-avatar__fill" role="img" aria-label={name} />;
}

const hueStyle = (name: string) => ({ '--hue': hueOf(name) }) as CSSProperties;

function Avatar({ name, src, size = 'md', status, shape = 'circle' }: AvatarProps) {
  return (
    <span className={cx('geist-avatar', `geist-avatar--${size}`)} data-shape={shape} style={hueStyle(name)}>
      <Face name={name} src={src} />
      {status && <span className="geist-avatar__status" data-status={status} role="img" aria-label={status} />}
    </span>
  );
}

function AvatarGroup({ people, max = 4, size = 'md', shape = 'circle' }: AvatarGroupProps) {
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  return (
    <div className={cx('geist-avatars', `geist-avatars--${size}`)} data-shape={shape} role="group" aria-label={`${people.length} people`}>
      {shown.map((p, i) => (
        <span key={`${p.name}${i}`} className={cx('geist-avatar', `geist-avatar--${size}`)} data-shape={shape} style={{ ...hueStyle(p.name), zIndex: shown.length - i }}>
          <Face name={p.name} src={p.src} />
        </span>
      ))}
      {rest > 0 && (
        <span className={cx('geist-avatar', 'geist-avatar--more', `geist-avatar--${size}`)} data-shape={shape} role="img" aria-label={`${rest} more`}>
          <span className="geist-avatar__count">+{rest}</span>
        </span>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------- Badge */
function Badge({ children, tone = 'neutral', max = 99 }: BadgeProps) {
  const content = typeof children === 'number' && children > max ? `${max}+` : children;
  const dot = children === undefined || children === null || children === false;
  return <span className={cx('geist-badge', `geist-badge--${tone}`, dot && 'geist-badge--dot', typeof children === 'number' && 'geist-badge--count')}>{!dot && content}</span>;
}

/* ---------------------------------------------------------------- TagGroup */
function TagGroup({ label, items, selectionMode = 'none', selectedKeys, defaultSelectedKeys, onSelectionChange, onRemove }: TagGroupProps) {
  return (
    <RTagGroup
      className={cx('geist-tags', selectionMode !== 'none' && 'geist-tags--select')}
      aria-label={label ? undefined : 'Tags'}
      selectionMode={selectionMode}
      selectedKeys={selectedKeys}
      defaultSelectedKeys={defaultSelectedKeys}
      onSelectionChange={onSelectionChange}
      onRemove={onRemove}
    >
      {label && <Label className="geist-label">{label}</Label>}
      <TagList className="geist-tags__list">
        {items.map((it) => (
          <Tag key={it.id} id={it.id} textValue={it.label} className="geist-tag">
            {({ allowsRemoving }) => (
              <>
                {it.icon && <span className="geist-tag__icon">{it.icon}</span>}
                <span>{it.label}</span>
                {allowsRemoving && (
                  <RButton slot="remove" className="geist-tag__remove">
                    <svg viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden>
                      <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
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
  return <RSeparator orientation={orientation} className={cx('geist-sep', isInset && 'geist-sep--inset')} />;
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
