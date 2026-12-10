'use client';
import { useState, type CSSProperties, type ReactNode } from 'react';
import {
  Button as RACButton,
  Cell,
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
  Separator as RACSeparator,
  Table as RACTable,
  TableBody,
  TableHeader,
  Tag,
  TagGroup as RACTagGroup,
  TagList,
  Text,
  Tree as RACTree,
  TreeItem,
  TreeItemContent,
} from 'react-aria-components';
import { Icon, useLayout, useThemeOptions, type SortDescriptor, type TableColumn, type TableProps, type TreeNode, type ThemeComponents, type Key } from '@shiftshape/core';
import { useGlass } from '../lib/glass';
import { concentric } from '../lib/layout-concentric';
import { usePlatform } from '../lib/platform';
import { initials } from '../lib/data-display-person';

// Apple: Table, List, Tree, Card, Accordion, Avatar, AvatarGroup, Badge, TagGroup, Separator.
// Styles for this group live in ../styles/data-display.css (numbers and sources are listed there).

const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(' ');

/* ------------------------------------------------------------------- Table */
// NSTableView: alternating rows, 13px text, header with sort chevron and column separators,
// accent selection with white text. iOS gets the same grid as a rounded grouped card.
// shortcut: uncontrolled sorting compares accessor values as numbers or strings; pass
// sortDescriptor + onSortChange to sort anything richer.
function sortRows<T extends { id: Key }>(rows: T[], columns: TableColumn<T>[], sd?: SortDescriptor): T[] {
  const col = columns.find((c) => c.id === sd?.column);
  if (!sd || !col) return rows;
  const val = (r: T) => {
    const v = col.accessor(r);
    return typeof v === 'number' ? v : typeof v === 'string' ? v : String(v ?? '');
  };
  const dir = sd.direction === 'descending' ? -1 : 1;
  return [...rows].sort((a, b) => {
    const x = val(a);
    const y = val(b);
    return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true })) * dir;
  });
}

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
  const [innerSort, setInnerSort] = useState<SortDescriptor | undefined>();
  const sd = sortDescriptor ?? innerSort;
  const data = sortDescriptor ? rows : sortRows(rows, columns, innerSort);

  const table = (
    <RACTable
      aria-label={ariaLabel}
      className="glass-table"
      data-density={density}
      selectionMode={selectionMode}
      selectionBehavior="replace"
      selectedKeys={selectedKeys}
      onSelectionChange={onSelectionChange}
      sortDescriptor={sd}
      onSortChange={(d) => {
        setInnerSort(d);
        onSortChange?.(d);
      }}
      onRowAction={onRowAction ? (k) => onRowAction(k as Key) : undefined}
    >
      <TableHeader className="glass-table__head">
        {columns.map((c) => (
          <Column
            key={c.id}
            id={c.id}
            isRowHeader={c.isRowHeader}
            allowsSorting={c.allowsSorting}
            {...(resizable ? { defaultWidth: c.width, minWidth: 48 } : { width: c.width })}
            className="glass-table__th"
            data-align={c.align ?? 'start'}
          >
            {({ allowsSorting, sortDirection }) => (
              <div className="glass-table__thin">
                <span className="glass-table__title">{c.title}</span>
                {allowsSorting && (
                  <span className="glass-table__sort" data-dir={sortDirection ?? 'none'} aria-hidden>
                    <Icon name={sortDirection === 'descending' ? 'chevronDown' : 'chevronUp'} />
                  </span>
                )}
                {resizable && <ColumnResizer className="glass-table__resizer" />}
              </div>
            )}
          </Column>
        ))}
      </TableHeader>
      <TableBody items={data} renderEmptyState={() => <div className="glass-table__empty">{emptyState ?? 'No items'}</div>}>
        {(row) => (
          <Row id={row.id} className="glass-table__row" href={rowHref?.(row)} data-ss-row-tone={rowTone?.(row)}>
            {columns.map((c) => (
              <Cell key={c.id} className="glass-table__td" data-align={c.align ?? 'start'}>
                {c.accessor(row)}
              </Cell>
            ))}
          </Row>
        )}
      </TableBody>
    </RACTable>
  );
  return resizable ? (
    <ResizableTableContainer className="glass-table-wrap">{table}</ResizableTableContainer>
  ) : (
    <div className="glass-table-wrap">{table}</div>
  );
}

/* -------------------------------------------------------------------- List */
// iOS: UITableView / UICollectionView list, inset grouped or plain, 44pt rows.
// macOS: plain NSTableView-style list with rounded accent selection.
const List: ThemeComponents['List'] = ({
  'aria-label': ariaLabel,
  items,
  selectionMode = 'none',
  selectedKeys,
  onSelectionChange,
  onAction,
  variant = 'plain',
  header,
  footer,
}) => (
  <div className={cx('glass-list', `glass-list--${variant}`)}>
    {header && <div className="glass-list__header">{header}</div>}
    <ListBox
      aria-label={ariaLabel}
      className="glass-list__box"
      selectionMode={selectionMode}
      selectedKeys={selectedKeys}
      onSelectionChange={onSelectionChange}
      onAction={onAction ? (k) => onAction(k as Key) : undefined}
    >
      {items.map((it) => (
        <ListBoxItem key={it.id} id={it.id} textValue={it.title} href={it.href} isDisabled={it.isDisabled} className="glass-list__item">
          {({ isSelected }) => (
            <>
              {it.leading && <span className="glass-list__lead">{it.leading}</span>}
              <span className="glass-list__body">
                <span className="glass-list__text">
                  <Text slot="label" className="glass-list__title">{it.title}</Text>
                  {it.subtitle && <Text slot="description" className="glass-list__sub">{it.subtitle}</Text>}
                </span>
                {it.trailing && <span className="glass-list__trail" data-ss-list-trailing="">{it.trailing}</span>}
                {selectionMode !== 'none' && isSelected && (
                  <span className="glass-list__check" aria-hidden>
                    <Icon name="check" />
                  </span>
                )}
                {it.hasChevron && (
                  <span className="glass-list__chev" aria-hidden>
                    <Icon name="chevronEnd" />
                  </span>
                )}
              </span>
            </>
          )}
        </ListBoxItem>
      ))}
    </ListBox>
    {footer && <div className="glass-list__footer">{footer}</div>}
  </div>
);

/* -------------------------------------------------------------------- Tree */
// NSOutlineView: disclosure triangles that rotate, 16px indent per level.
function Disclosure_({ expanded }: { expanded?: boolean }) {
  return (
    <svg className="glass-tree__tri" data-expanded={expanded ? '' : undefined} viewBox="0 0 12 12" width="1em" height="1em" aria-hidden focusable="false">
      <path d="M4.2 2.6l4 3.4-4 3.4z" fill="currentColor" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

function renderNode(n: TreeNode): ReactNode {
  return (
    <TreeItem key={n.id} id={n.id} textValue={n.label} className="glass-tree__item">
      <TreeItemContent>
        {({ hasChildItems, isExpanded, level }) => (
          <div className="glass-tree__row" style={{ '--lvl': level - 1 } as CSSProperties}>
            {hasChildItems ? (
              <RACButton slot="chevron" className="glass-tree__chev">
                <Disclosure_ expanded={isExpanded} />
              </RACButton>
            ) : (
              <span className="glass-tree__chev" aria-hidden />
            )}
            {n.icon && <span className="glass-tree__icon" aria-hidden>{n.icon}</span>}
            <span className="glass-tree__label">{n.label}</span>
          </div>
        )}
      </TreeItemContent>
      {n.children?.map(renderNode)}
    </TreeItem>
  );
}

const Tree: ThemeComponents['Tree'] = ({ 'aria-label': ariaLabel, items, selectionMode = 'none', selectedKeys, onSelectionChange, defaultExpandedKeys, onAction }) => (
  <RACTree
    aria-label={ariaLabel}
    className="glass-tree"
    selectionMode={selectionMode}
    selectedKeys={selectedKeys}
    onSelectionChange={onSelectionChange}
    defaultExpandedKeys={defaultExpandedKeys}
    onAction={onAction ? (k) => onAction(k as Key) : undefined}
  >
    {items.map(renderNode)}
  </RACTree>
);

/* -------------------------------------------------------------------- Card */
// A widget-like rounded card. elevated = glass in liquid mode, a lifted grouped surface in frosted;
// filled = secondarySystemGroupedBackground; outlined = hairline only.
const Card: ThemeComponents['Card'] = ({ children, title, subtitle, media, actions, headerAction, variant = 'elevated', onPress }) => {
  const { glass } = useThemeOptions();
  const depth = useLayout().depth;
  const g = useGlass({ material: 'regular', radius: usePlatform() === 'ios' ? 22 : 12 });
  const panel = variant === 'elevated' && glass === 'liquid';
  return (
    <article
      ref={panel ? g.ref : undefined}
      className={cx('glass-card', `glass-card--${variant}`, onPress && 'glass-card--press', panel && g.className)}
      style={{
        ...(panel ? g.style : {}),
        // Rule 12: Card padding is the 16px of head/body; its default corner is 22 (iOS) / 12 (macOS), squircle-scaled.
        ...concentric({ parentDepth: depth, padding: '16px', fallback: 'calc((12px + var(--gl-ios) * 10px) * var(--gl-k, 1))' }),
      }}
    >
      {onPress && <RACButton className="glass-card__press" onPress={onPress} aria-label={title ?? subtitle ?? 'Open'} />}
      {media && <div className="glass-card__media">{media}</div>}
      {(title || subtitle) && (
        <div className="glass-card__head" data-ss-card-head="">
          {title && <h3 className="glass-card__title">{title}</h3>}
          {subtitle && <p className="glass-card__subtitle">{subtitle}</p>}
          {headerAction && <div data-ss-card-action="">{headerAction}</div>}
        </div>
      )}
      {children && <div className="glass-card__body">{children}</div>}
      {actions && <div className="glass-card__actions">{actions}</div>}
    </article>
  );
};

/* --------------------------------------------------------------- Accordion */
// macOS disclosure group: the triangle sits before the title and rotates. iOS: a grouped list
// whose rows carry a trailing chevron that rotates.
const Accordion: ThemeComponents['Accordion'] = ({ items, allowsMultipleExpanded, defaultExpandedKeys }) => (
  <DisclosureGroup className="glass-acc" allowsMultipleExpanded={allowsMultipleExpanded} defaultExpandedKeys={defaultExpandedKeys}>
    {items.map((it) => (
      <Disclosure key={it.id} id={it.id} isDisabled={it.isDisabled} className="glass-acc__item">
        <Heading level={3} className="glass-acc__heading">
          <RACButton slot="trigger" className="glass-acc__trigger">
            <span className="glass-acc__chev" aria-hidden>
              <Icon name="chevronEnd" />
            </span>
            <span className="glass-acc__title">{it.title}</span>
          </RACButton>
        </Heading>
        <DisclosurePanel className="glass-acc__panel">
          <div className="glass-acc__content">{it.content}</div>
        </DisclosurePanel>
      </Disclosure>
    ))}
  </DisclosureGroup>
);

/* ------------------------------------------------------------------ Avatar */
function Face({ name, src }: { name: string; src?: string }) {
  const [broken, setBroken] = useState(false);
  if (src && !broken) return <img className="glass-avatar__img" src={src} alt={name} onError={() => setBroken(true)} />;
  return (
    <span className="glass-avatar__mono" role="img" aria-label={name}>
      {initials(name)}
    </span>
  );
}

const Avatar: ThemeComponents['Avatar'] = ({ name, src, size = 'md', status, shape = 'circle' }) => (
  <span className={cx('glass-avatar', `glass-avatar--${size}`)} data-shape={shape}>
    <Face name={name} src={src} />
    {status && <span className="glass-avatar__status" data-status={status} role="img" aria-label={status} />}
  </span>
);

const AvatarGroup: ThemeComponents['AvatarGroup'] = ({ people, max = 4, size = 'md', shape = 'circle' }) => {
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  return (
    <div className={cx('glass-avatars', `glass-avatars--${size}`)} role="group" aria-label={`${people.length} people`}>
      {shown.map((p, i) => (
        <span key={`${p.name}${i}`} className={cx('glass-avatar', `glass-avatar--${size}`)} data-shape={shape} style={{ zIndex: shown.length - i }}>
          <Face name={p.name} src={p.src} />
        </span>
      ))}
      {rest > 0 && (
        <span className={cx('glass-avatar glass-avatar--more', `glass-avatar--${size}`)} data-shape={shape} role="img" aria-label={`${rest} more`}>
          <span className="glass-avatar__mono" aria-hidden>+{rest}</span>
        </span>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------- Badge */
const Badge: ThemeComponents['Badge'] = ({ children, tone = 'neutral', max = 99 }) => {
  const dot = children === undefined || children === null || children === false;
  const content = typeof children === 'number' && children > max ? `${max}+` : children;
  return <span className={cx('glass-badge', `glass-badge--${tone}`, dot && 'glass-badge--dot')}>{!dot && content}</span>;
};

/* ---------------------------------------------------------------- TagGroup */
// macOS: NSTokenField tokens. iOS: capsule filter chips.
const TagGroup: ThemeComponents['TagGroup'] = ({ label, items, selectionMode = 'none', selectedKeys, defaultSelectedKeys, onSelectionChange, onRemove }) => (
  <RACTagGroup
    className="glass-tags"
    aria-label={label ? undefined : 'Tags'}
    selectionMode={selectionMode}
    selectedKeys={selectedKeys}
    defaultSelectedKeys={defaultSelectedKeys}
    onSelectionChange={onSelectionChange}
    onRemove={onRemove}
  >
    {label && <Label className="glass-tags__label">{label}</Label>}
    <TagList className="glass-tags__list">
      {items.map((it) => (
        <Tag key={it.id} id={it.id} textValue={it.label} className="glass-tag">
          {({ allowsRemoving }) => (
            <>
              {it.icon && <span className="glass-tag__icon" aria-hidden>{it.icon}</span>}
              <span className="glass-tag__label">{it.label}</span>
              {allowsRemoving && (
                <RACButton slot="remove" className="glass-tag__remove">
                  <Icon name="close" />
                </RACButton>
              )}
            </>
          )}
        </Tag>
      ))}
    </TagList>
  </RACTagGroup>
);

/* --------------------------------------------------------------- Separator */
// Orientation is passed through untouched so a Separator inside a Toolbar keeps the context's orientation.
const Separator: ThemeComponents['Separator'] = ({ orientation, isInset }) => (
  <RACSeparator orientation={orientation} className={cx('glass-sep', isInset && 'glass-sep--inset')} />
);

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
