'use client';
import { useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import {
  Button as RACButton,
  Cell,
  Collection,
  Column,
  ColumnResizer,
  Disclosure,
  DisclosureGroup,
  DisclosurePanel,
  GridList,
  GridListItem,
  Group,
  Heading,
  Label,
  ResizableTableContainer,
  Row,
  Separator as RACSeparator,
  Table as RACTable,
  TableBody,
  TableHeader,
  Tag,
  TagGroup as RACTagGroup,
  TagList,
  Tree as RACTree,
  TreeItem,
  TreeItemContent,
  useTableOptions,
} from 'react-aria-components';
import { useLayout, type Key, type SortDescriptor, type TableColumn, type ThemeComponents, type TreeNode } from '@shiftshape/core';
import { icons } from '../icons';
import { concentricStyle } from '../lib/layout-concentric';
import { BadgeMark, PresenceBadge, SelectionCheckbox, SortArrow, avatarColor, initials } from '../lib/data-display-parts';

// Fluent 2: Table, List, Tree, Card, Accordion, Avatar, AvatarGroup, Badge, TagGroup, Separator. Styles in ../styles/data-display.css.
const ChevronEnd = icons.chevronEnd!;
const Close = icons.close!;
const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(' ');

/* ----------------------------------------------------------------- Table */

type AnyRow = { id: Key } & Record<string, unknown>;
type Col = TableColumn<AnyRow>;

function TableHead({ columns, resizable }: { columns: Col[]; resizable: boolean }) {
  const { selectionBehavior, selectionMode } = useTableOptions();
  return (
    <TableHeader className="fluent-table__head">
      {selectionBehavior === 'toggle' && (
        <Column width={44} minWidth={44} maxWidth={44} className="fluent-table__col fluent-table__col--select">
          {selectionMode === 'multiple' ? <SelectionCheckbox /> : <span className="fluent-visually-hidden">Select</span>}
        </Column>
      )}
      <Collection items={columns}>
        {(c) => (
          <Column
            id={c.id}
            isRowHeader={c.isRowHeader}
            allowsSorting={c.allowsSorting}
            defaultWidth={resizable ? c.width : undefined}
            minWidth={resizable ? 72 : undefined}
            style={!resizable && c.width ? { width: c.width } : undefined}
            className={`fluent-table__col fluent-table__col--${c.align ?? 'start'}`}
          >
            {({ allowsSorting, sortDirection }) => (
              <div className="fluent-table__colwrap">
                <Group role="presentation" tabIndex={-1} className="fluent-table__header">
                  <span className="fluent-table__title">{c.title}</span>
                  {allowsSorting && (
                    <span className="fluent-table__sort" data-direction={sortDirection}>
                      <SortArrow />
                    </span>
                  )}
                </Group>
                {resizable && <ColumnResizer className="fluent-table__resizer" />}
              </div>
            )}
          </Column>
        )}
      </Collection>
    </TableHeader>
  );
}

function TableRow({ row, columns, href, tone }: { row: AnyRow; columns: Col[]; href?: string; tone?: string }) {
  const { selectionBehavior } = useTableOptions();
  return (
    <Row id={row.id} className="fluent-table__row" href={href} data-ss-row-tone={tone}>
      {selectionBehavior === 'toggle' && (
        <Cell className="fluent-table__cell fluent-table__cell--select">
          <SelectionCheckbox />
        </Cell>
      )}
      <Collection items={columns}>
        {(c) => <Cell className={`fluent-table__cell fluent-table__cell--${c.align ?? 'start'}`}>{c.accessor(row)}</Cell>}
      </Collection>
    </Row>
  );
}

const sortValue = (v: ReactNode) => (typeof v === 'number' ? v : typeof v === 'string' ? v.toLowerCase() : '');

/** Fluent DataGrid: selection column, sortable headers, resizable columns, v9 row heights
 *  (extra-small 24 is skipped; small 34, medium 44; spacious 52 is the next 8px step). */
const Table: ThemeComponents['Table'] = ({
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
}) => {
  const [innerSort, setInnerSort] = useState<SortDescriptor | undefined>();
  const resizable = allowsResizing ?? columns.some((c) => c.width != null);
  // Controlled sort: the app orders `rows`. Uncontrolled: sort here by the accessor value.
  const data = useMemo(() => {
    if (sortDescriptor || !innerSort) return rows;
    const col = columns.find((c) => c.id === innerSort.column);
    if (!col) return rows;
    const dir = innerSort.direction === 'descending' ? -1 : 1;
    return [...rows].sort((a, b) => {
      const x = sortValue(col.accessor(a));
      const y = sortValue(col.accessor(b));
      return (x < y ? -1 : x > y ? 1 : 0) * dir;
    });
  }, [rows, columns, sortDescriptor, innerSort]);

  const table = (
    <RACTable
      aria-label={ariaLabel}
      className="fluent-table"
      selectionMode={selectionMode}
      selectedKeys={selectedKeys}
      onSelectionChange={onSelectionChange}
      sortDescriptor={sortDescriptor ?? innerSort}
      onSortChange={(d) => {
        setInnerSort(d);
        onSortChange?.(d);
      }}
      onRowAction={onRowAction ? (k) => onRowAction(k as Key) : undefined}
    >
      <TableHead columns={columns} resizable={resizable} />
      <TableBody items={data} renderEmptyState={emptyState !== undefined ? () => <div className="fluent-table__empty">{emptyState}</div> : undefined}>
        {(row) => <TableRow row={row as AnyRow} columns={columns} href={rowHref?.(row)} tone={rowTone?.(row)} />}
      </TableBody>
    </RACTable>
  );
  return (
    <div className="fluent-table-wrap" data-density={density}>
      {resizable ? <ResizableTableContainer className="fluent-table-scroll">{table}</ResizableTableContainer> : <div className="fluent-table-scroll">{table}</div>}
    </div>
  );
};

/* ------------------------------------------------------------------ List */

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
  <div className="fluent-list" data-variant={variant}>
    {header && <div className="fluent-list__header">{header}</div>}
    <GridList
      aria-label={ariaLabel}
      className="fluent-list__items"
      selectionMode={selectionMode}
      selectionBehavior={selectionMode === 'multiple' ? 'toggle' : 'replace'}
      selectedKeys={selectedKeys}
      onSelectionChange={onSelectionChange}
      onAction={onAction ? (k) => onAction(k as Key) : undefined}
      disabledKeys={items.filter((i) => i.isDisabled).map((i) => i.id)}
    >
      {items.map((it) => (
        <GridListItem key={it.id} id={it.id} textValue={it.title} href={it.href} className="fluent-list__item" data-two-line={it.subtitle ? '' : undefined}>
          {selectionMode === 'multiple' && (
            <span className="fluent-list__check">
              <SelectionCheckbox />
            </span>
          )}
          {it.leading && <span className="fluent-list__leading">{it.leading}</span>}
          <span className="fluent-list__text">
            <span className="fluent-list__title">{it.title}</span>
            {it.subtitle && <span className="fluent-list__subtitle">{it.subtitle}</span>}
          </span>
          {it.trailing && <span className="fluent-list__trailing" data-ss-list-trailing="">{it.trailing}</span>}
          {it.hasChevron && (
            <span className="fluent-list__chevron fluent-icon" aria-hidden>
              <ChevronEnd size={16} />
            </span>
          )}
        </GridListItem>
      ))}
    </GridList>
    {footer && <div className="fluent-list__footer">{footer}</div>}
  </div>
);

/* ------------------------------------------------------------------ Tree */

function renderTreeItem(node: TreeNode): ReactNode {
  return (
    <TreeItem key={node.id} id={node.id} textValue={node.label} className="fluent-tree__item">
      <TreeItemContent>
        {({ hasChildItems, selectionMode }) => (
          <div className="fluent-tree__row">
            {hasChildItems ? (
              <RACButton slot="chevron" className="fluent-tree__chevron fluent-icon">
                <ChevronEnd size={12} />
              </RACButton>
            ) : (
              <span className="fluent-tree__chevron fluent-tree__chevron--empty" />
            )}
            {selectionMode === 'multiple' && <SelectionCheckbox />}
            {node.icon && (
              <span className="fluent-tree__icon fluent-icon" aria-hidden>
                {node.icon}
              </span>
            )}
            <span className="fluent-tree__label">{node.label}</span>
          </div>
        )}
      </TreeItemContent>
      {node.children?.map(renderTreeItem)}
    </TreeItem>
  );
}

const Tree: ThemeComponents['Tree'] = ({ 'aria-label': ariaLabel, items, selectionMode = 'none', selectedKeys, onSelectionChange, defaultExpandedKeys, onAction }) => (
  <RACTree
    aria-label={ariaLabel}
    className="fluent-tree"
    selectionMode={selectionMode}
    selectionBehavior={selectionMode === 'multiple' ? 'toggle' : 'replace'}
    selectedKeys={selectedKeys}
    onSelectionChange={onSelectionChange}
    defaultExpandedKeys={defaultExpandedKeys}
    onAction={onAction ? (k) => onAction(k as Key) : undefined}
  >
    {items.map(renderTreeItem)}
  </RACTree>
);

/* ------------------------------------------------------------------ Card */

// Contract variant -> v9 Card appearance: elevated -> filled (shadow4), filled -> filled-alternative
// (Background2, shadow4), outlined -> outline (transparent, Stroke1).
const cardAppearance = { elevated: 'filled', filled: 'filled-alternative', outlined: 'outline' } as const;

const Card: ThemeComponents['Card'] = ({ children, title, subtitle, media, actions, headerAction, variant = 'elevated', onPress }) => {
  const { depth } = useLayout();
  return (
    <div className="fluent-card" data-appearance={cardAppearance[variant]} data-pressable={onPress ? '' : undefined} style={concentricStyle(depth, undefined, '16px')}>
      {onPress && <RACButton className="fluent-card__press" onPress={onPress} aria-label={title ?? 'Open'} />}
      {media && <div className="fluent-card__media">{media}</div>}
      {(title || subtitle) && (
        <div className="fluent-card__header" data-ss-card-head="">
          {title && <div className="fluent-card__title">{title}</div>}
          {subtitle && <div className="fluent-card__subtitle">{subtitle}</div>}
          {headerAction && <div data-ss-card-action="">{headerAction}</div>}
        </div>
      )}
      {children && <div className="fluent-card__content">{children}</div>}
      {actions && <div className="fluent-card__footer">{actions}</div>}
    </div>
  );
};

/* ------------------------------------------------------------- Accordion */

const Accordion: ThemeComponents['Accordion'] = ({ items, allowsMultipleExpanded, defaultExpandedKeys }) => (
  <DisclosureGroup className="fluent-accordion" allowsMultipleExpanded={allowsMultipleExpanded} defaultExpandedKeys={defaultExpandedKeys}>
    {items.map((it) => (
      <Disclosure key={it.id} id={it.id} isDisabled={it.isDisabled} className="fluent-accordion__item">
        <Heading level={3} className="fluent-accordion__heading">
          <RACButton slot="trigger" className="fluent-accordion__trigger">
            <span className="fluent-accordion__chevron fluent-icon" aria-hidden>
              <ChevronEnd size={20} />
            </span>
            <span className="fluent-accordion__title">{it.title}</span>
          </RACButton>
        </Heading>
        <DisclosurePanel className="fluent-accordion__panel">
          <div className="fluent-accordion__content">{it.content}</div>
        </DisclosurePanel>
      </Disclosure>
    ))}
  </DisclosureGroup>
);

/* ---------------------------------------------------------------- Avatar */

// Avatar sizes (px) and the PresenceBadge size paired with each (v9 sizes 24 / 32 / 48 / 64).
const avatarPx = { sm: 24, md: 32, lg: 48, xl: 64 } as const;
const presencePx = { sm: 10, md: 12, lg: 16, xl: 20 } as const;
const presenceLabel = { online: 'available', away: 'away', busy: 'busy', offline: 'offline' } as const;

function AvatarView({
  name,
  src,
  size = 'md',
  status,
  shape = 'circle',
  label = true,
}: {
  name: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  status?: 'online' | 'away' | 'busy' | 'offline';
  shape?: 'circle' | 'square';
  label?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const showImg = src && !failed;
  return (
    <span
      className="fluent-avatar"
      data-size={size}
      data-shape={shape}
      data-color={avatarColor(name)}
      style={{ '--fl-avatar': `${avatarPx[size]}px` } as CSSProperties}
      role={label ? 'img' : undefined}
      aria-label={label ? (status ? `${name}, ${presenceLabel[status]}` : name) : undefined}
    >
      {showImg ? <img className="fluent-avatar__img" src={src} alt="" onError={() => setFailed(true)} /> : <span className="fluent-avatar__initials" aria-hidden>{initials(name)}</span>}
      {status && <PresenceBadge status={status} size={presencePx[size]} />}
    </span>
  );
}

const Avatar: ThemeComponents['Avatar'] = (props) => <AvatarView {...props} />;

/** v9 AvatarGroup `stack` layout (overlapping, ring in the surface color) for circles and `spread`
 *  (gap 4px) for square avatars, which stand for teams and organisations that read better apart.
 *  The `pie` layout needs a prop the contract does not have. */
const AvatarGroup: ThemeComponents['AvatarGroup'] = ({ people, max = 4, size = 'md', shape = 'circle' }) => {
  const shown = people.slice(0, max);
  const extra = people.length - shown.length;
  return (
    <span className="fluent-avatar-group" data-layout={shape === 'square' ? 'spread' : 'stack'} data-size={size} role="group" aria-label={people.map((p) => p.name).join(', ')}>
      {shown.map((p) => (
        <span key={p.name} className="fluent-avatar-group__item">
          <AvatarView name={p.name} src={p.src} size={size} shape={shape} label={false} />
        </span>
      ))}
      {extra > 0 && (
        <span className="fluent-avatar-group__item">
          <span className="fluent-avatar fluent-avatar--overflow" data-size={size} data-shape={shape} style={{ '--fl-avatar': `${avatarPx[size]}px` } as CSSProperties} role="img" aria-label={`${extra} more`}>
            <span className="fluent-avatar__initials" aria-hidden>+{extra}</span>
          </span>
        </span>
      )}
    </span>
  );
};

/* ----------------------------------------------------------------- Badge */

const Badge: ThemeComponents['Badge'] = ({ children, tone, max }) => (
  <BadgeMark tone={tone} max={max}>
    {children}
  </BadgeMark>
);

/* -------------------------------------------------------------- TagGroup */

/** Static tags render as v9 Tag, selectable ones as InteractionTag (selected = brand appearance). */
const TagGroup: ThemeComponents['TagGroup'] = ({ label, items, selectionMode = 'none', selectedKeys, defaultSelectedKeys, onSelectionChange, onRemove }) => (
  <RACTagGroup
    className="fluent-tags"
    aria-label={label ?? 'Tags'}
    selectionMode={selectionMode}
    selectedKeys={selectedKeys}
    defaultSelectedKeys={defaultSelectedKeys}
    onSelectionChange={onSelectionChange}
    onRemove={onRemove}
  >
    {label && <Label className="fluent-tags__label">{label}</Label>}
    <TagList className="fluent-tags__list">
      {items.map((it) => (
        <Tag key={it.id} id={it.id} textValue={it.label} className={cx('fluent-tag', selectionMode !== 'none' && 'fluent-tag--interactive')}>
          {({ allowsRemoving }) => (
            <>
              {it.icon && (
                <span className="fluent-tag__icon fluent-icon" aria-hidden>
                  {it.icon}
                </span>
              )}
              <span className="fluent-tag__label">{it.label}</span>
              {allowsRemoving && (
                <RACButton slot="remove" className="fluent-tag__dismiss" aria-label={`Remove ${it.label}`}>
                  <Close size={16} />
                </RACButton>
              )}
            </>
          )}
        </Tag>
      ))}
    </TagList>
  </RACTagGroup>
);

/* ------------------------------------------------------------- Separator */

const Separator: ThemeComponents['Separator'] = ({ orientation = 'horizontal', isInset }) => (
  <RACSeparator orientation={orientation} className="fluent-divider" data-orientation={orientation} data-inset={isInset || undefined} />
);

export const dataDisplay: Partial<ThemeComponents> = { Table, List, Tree, Card, Accordion, Avatar, AvatarGroup, Badge, TagGroup, Separator };
