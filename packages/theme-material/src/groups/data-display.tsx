'use client';
import { useMemo, useState, type ReactNode } from 'react';
import {
  Button as RACButton,
  Cell,
  Checkbox as RACCheckbox,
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
import { concentricStyle } from '../lib/layout-concentric';
import { Ripple } from '../lib/ripple';
import { CheckIcon, ChevronDownIcon, ChevronEndIcon, CloseIcon } from '../icons';
import { ArrowUpIcon, BadgeMark, CheckboxMark, avatarTone, initials } from '../lib/data-display-parts';

// Material 3 Expressive: Table, List, Tree, Card, Accordion, Avatar, AvatarGroup, Badge, TagGroup, Separator.
// Styles for this group live in ../styles/data-display.css (token sources cited there).

/* ----------------------------------------------------------------- Table */

/** Row / header selection checkbox: the selection group's .material-checkbox markup, driven by RAC's selection slot. */
function SelectionCheckbox() {
  return (
    <RACCheckbox slot="selection" className="material-checkbox">
      <span className="material-checkbox__target">
        <Ripple centered />
        <span className="material-checkbox__box">
          <CheckboxMark />
        </span>
      </span>
    </RACCheckbox>
  );
}

type AnyRow = { id: Key } & Record<string, unknown>;
type Col = TableColumn<AnyRow>;

function TableHead({ columns, resizable }: { columns: Col[]; resizable: boolean }) {
  const { selectionBehavior, selectionMode } = useTableOptions();
  return (
    <TableHeader className="material-table__head">
      {selectionBehavior === 'toggle' && (
        <Column width={56} minWidth={56} maxWidth={56} className="material-table__col material-table__col--select">
          {selectionMode === 'multiple' ? <SelectionCheckbox /> : <span className="material-visually-hidden">Select</span>}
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
            className={`material-table__col material-table__col--${c.align ?? 'start'}`}
          >
            {({ allowsSorting, sortDirection }) => (
              <div className="material-table__colwrap">
                <Group role="presentation" tabIndex={-1} className="material-table__header">
                  <span className="material-table__title">{c.title}</span>
                  {allowsSorting && (
                    <span className="material-table__sort" data-direction={sortDirection}>
                      <ArrowUpIcon />
                    </span>
                  )}
                </Group>
                {resizable && <ColumnResizer className="material-table__resizer" />}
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
    <Row id={row.id} className="material-table__row" href={href} data-ss-row-tone={tone}>
      {selectionBehavior === 'toggle' && (
        <Cell className="material-table__cell material-table__cell--select">
          <SelectionCheckbox />
        </Cell>
      )}
      <Collection items={columns}>
        {(c) => <Cell className={`material-table__cell material-table__cell--${c.align ?? 'start'}`}>{c.accessor(row)}</Cell>}
      </Collection>
    </Row>
  );
}

const sortValue = (v: ReactNode) => (typeof v === 'number' ? v : typeof v === 'string' ? v.toLowerCase() : '');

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
      className="material-table"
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
      <TableBody
        items={data}
        renderEmptyState={emptyState !== undefined ? () => <div className="material-table__empty">{emptyState}</div> : undefined}
      >
        {(row) => <TableRow row={row as AnyRow} columns={columns} href={rowHref?.(row)} tone={rowTone?.(row)} />}
      </TableBody>
    </RACTable>
  );
  return (
    <div className={`material-table-wrap material-table-wrap--${density}`}>
      {resizable ? <ResizableTableContainer className="material-table-scroll">{table}</ResizableTableContainer> : <div className="material-table-scroll">{table}</div>}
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
  <div className={`material-list material-list--${variant}`}>
    {header && <div className="material-list__header">{header}</div>}
    <GridList
      aria-label={ariaLabel}
      className="material-list__items"
      selectionMode={selectionMode}
      selectionBehavior={selectionMode === 'multiple' ? 'toggle' : 'replace'}
      selectedKeys={selectedKeys}
      onSelectionChange={onSelectionChange}
      onAction={onAction ? (k) => onAction(k as Key) : undefined}
      disabledKeys={items.filter((i) => i.isDisabled).map((i) => i.id)}
    >
      {items.map((it) => (
        <GridListItem
          key={it.id}
          id={it.id}
          textValue={it.title} href={it.href}
          className={`material-list__item md-stateful${it.subtitle ? ' material-list__item--two' : ''}`}
        >
          <Ripple />
          {it.leading && <span className="material-list__leading">{it.leading}</span>}
          <span className="material-list__text">
            <span className="material-list__title">{it.title}</span>
            {it.subtitle && <span className="material-list__subtitle">{it.subtitle}</span>}
          </span>
          {it.trailing && <span className="material-list__trailing" data-ss-list-trailing="">{it.trailing}</span>}
          {it.hasChevron && (
            <span className="material-list__chevron" aria-hidden>
              <ChevronEndIcon />
            </span>
          )}
          {selectionMode === 'multiple' && (
            <span className="material-list__check">
              <SelectionCheckbox />
            </span>
          )}
        </GridListItem>
      ))}
    </GridList>
    {footer && <div className="material-list__footer">{footer}</div>}
  </div>
);

/* ------------------------------------------------------------------ Tree */

function renderTreeItem(node: TreeNode): ReactNode {
  return (
    <TreeItem key={node.id} id={node.id} textValue={node.label} className="material-tree__item md-stateful">
      <TreeItemContent>
        {({ hasChildItems, selectionMode }) => (
          <div className="material-tree__row">
            <Ripple />
            {hasChildItems ? (
              <RACButton slot="chevron" className="material-tree__chevron">
                <ChevronEndIcon size={20} />
              </RACButton>
            ) : (
              <span className="material-tree__chevron material-tree__chevron--empty" />
            )}
            {selectionMode === 'multiple' && <SelectionCheckbox />}
            {node.icon && <span className="material-tree__icon" aria-hidden>{node.icon}</span>}
            <span className="material-tree__label">{node.label}</span>
          </div>
        )}
      </TreeItemContent>
      {node.children?.map(renderTreeItem)}
    </TreeItem>
  );
}

const Tree: ThemeComponents['Tree'] = ({
  'aria-label': ariaLabel,
  items,
  selectionMode = 'none',
  selectedKeys,
  onSelectionChange,
  defaultExpandedKeys,
  onAction,
}) => (
  <RACTree
    aria-label={ariaLabel}
    className="material-tree"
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

const Card: ThemeComponents['Card'] = ({ children, title, subtitle, media, actions, headerAction, variant = 'elevated', onPress }) => (
  <div className={`material-card material-card--${variant}${onPress ? ' material-card--pressable' : ''}`} style={concentricStyle(useLayout().depth, undefined, '16px')}>
    {onPress && (
      <RACButton className="material-card__press md-stateful md-focus-ring" onPress={onPress} aria-label={title ?? 'Open'}>
        <Ripple />
      </RACButton>
    )}
    {media && <div className="material-card__media">{media}</div>}
    {(title || subtitle) && (
      <div className="material-card__header" data-ss-card-head="">
        {title && <div className="material-card__title">{title}</div>}
        {subtitle && <div className="material-card__subtitle">{subtitle}</div>}
        {headerAction && <div data-ss-card-action="">{headerAction}</div>}
      </div>
    )}
    {children && <div className="material-card__content">{children}</div>}
    {actions && <div className="material-card__actions">{actions}</div>}
  </div>
);

/* ------------------------------------------------------------- Accordion */

const Accordion: ThemeComponents['Accordion'] = ({ items, allowsMultipleExpanded, defaultExpandedKeys }) => (
  <DisclosureGroup className="material-accordion" allowsMultipleExpanded={allowsMultipleExpanded} defaultExpandedKeys={defaultExpandedKeys}>
    {items.map((it) => (
      <Disclosure key={it.id} id={it.id} isDisabled={it.isDisabled} className="material-accordion__item">
        <Heading level={3} className="material-accordion__heading">
          <RACButton slot="trigger" className="material-accordion__trigger md-stateful">
            <Ripple />
            <span className="material-accordion__title">{it.title}</span>
            <span className="material-accordion__chevron" aria-hidden>
              <ChevronDownIcon />
            </span>
          </RACButton>
        </Heading>
        <DisclosurePanel className="material-accordion__panel">
          <div className="material-accordion__content">{it.content}</div>
        </DisclosurePanel>
      </Disclosure>
    ))}
  </DisclosureGroup>
);

/* ---------------------------------------------------------------- Avatar */

function AvatarView({ name, src, size = 'md', status, shape = 'circle', label = true }: { name: string; src?: string; size?: string; status?: string; shape?: 'circle' | 'square'; label?: boolean }) {
  const [failed, setFailed] = useState(false);
  const showImg = src && !failed;
  return (
    <span
      className={`material-avatar material-avatar--${size} material-avatar--${avatarTone(name)}`}
      data-shape={shape}
      role={label ? 'img' : undefined}
      aria-label={label ? (status ? `${name}, ${status}` : name) : undefined}
    >
      {showImg ? <img className="material-avatar__img" src={src} alt="" onError={() => setFailed(true)} /> : <span className="material-avatar__initials" aria-hidden>{initials(name)}</span>}
      {status && <span className="material-avatar__status" data-status={status} />}
    </span>
  );
}

const Avatar: ThemeComponents['Avatar'] = (props) => <AvatarView {...props} />;

const AvatarGroup: ThemeComponents['AvatarGroup'] = ({ people, max = 4, size = 'md', shape = 'circle' }) => {
  const shown = people.slice(0, max);
  const extra = people.length - shown.length;
  return (
    <span className="material-avatar-group" role="group" aria-label={people.map((p) => p.name).join(', ')}>
      {shown.map((p) => (
        <AvatarView key={p.name} name={p.name} src={p.src} size={size} shape={shape} label={false} />
      ))}
      {extra > 0 && (
        <span className={`material-avatar material-avatar--${size} material-avatar--more`} data-shape={shape} aria-label={`${extra} more`}>
          <span className="material-avatar__initials">+{extra}</span>
        </span>
      )}
    </span>
  );
};

/* ----------------------------------------------------------------- Badge */

const Badge: ThemeComponents['Badge'] = ({ children, tone, max }) => <BadgeMark value={children} tone={tone} max={max} />;

/* -------------------------------------------------------------- TagGroup */

const TagGroup: ThemeComponents['TagGroup'] = ({ label, items, selectionMode = 'none', selectedKeys, defaultSelectedKeys, onSelectionChange, onRemove }) => {
  // none -> assist chip, selectable -> filter chip (check when selected), onRemove -> input chip (close button).
  const kind = selectionMode !== 'none' ? 'filter' : onRemove ? 'input' : 'assist';
  return (
    <RACTagGroup
      className="material-tags"
      aria-label={label ?? 'Tags'}
      selectionMode={selectionMode}
      selectedKeys={selectedKeys}
      defaultSelectedKeys={defaultSelectedKeys}
      onSelectionChange={onSelectionChange}
      onRemove={onRemove}
    >
      {label && <Label className="material-tags__label">{label}</Label>}
      <TagList className="material-tags__list">
        {items.map((it) => (
          <Tag key={it.id} id={it.id} textValue={it.label} className={`material-tag material-tag--${kind} md-stateful`}>
            {({ allowsRemoving }) => (
              <>
                <Ripple />
                {selectionMode !== 'none' && (
                  <span className="material-tag__check" aria-hidden>
                    <CheckIcon size={18} />
                  </span>
                )}
                {it.icon && <span className="material-tag__icon" aria-hidden>{it.icon}</span>}
                <span className="material-tag__label">{it.label}</span>
                {allowsRemoving && (
                  <RACButton slot="remove" className="material-tag__remove" aria-label={`Remove ${it.label}`}>
                    <CloseIcon size={18} />
                  </RACButton>
                )}
              </>
            )}
          </Tag>
        ))}
      </TagList>
    </RACTagGroup>
  );
};

/* ------------------------------------------------------------- Separator */

const Separator: ThemeComponents['Separator'] = ({ orientation = 'horizontal', isInset }) => (
  <RACSeparator orientation={orientation} className={`material-separator material-separator--${orientation}${isInset ? ' material-separator--inset' : ''}`} />
);

export const dataDisplay: Partial<ThemeComponents> = { Table, List, Tree, Card, Accordion, Avatar, AvatarGroup, Badge, TagGroup, Separator };
