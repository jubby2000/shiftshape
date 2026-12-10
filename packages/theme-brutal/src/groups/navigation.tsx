'use client';
import {
  Breadcrumb,
  Breadcrumbs as RBreadcrumbs,
  Button as RButton,
  Header,
  Link as RLink,
  ListBox,
  ListBoxItem,
  ListBoxSection,
  Tab,
  TabList,
  TabPanel,
  Tabs as RTabs,
  Toolbar as RToolbar,
} from 'react-aria-components';
import { Icon } from '@shiftshape/core';
import type {
  BreadcrumbsProps,
  Key,
  LinkProps,
  NavBarProps,
  PaginationProps,
  SidebarProps,
  StepsProps,
  TabBarProps,
  TabsProps,
  ThemeComponents,
  ToolbarProps,
} from '@shiftshape/core';
import { cx } from '../lib/parts';
import { pageRange } from '../lib/navigation-pages';

// Brutal: Tabs, TabBar, Sidebar, NavBar, Breadcrumbs, Pagination, Toolbar, Steps, Link.
// Styles for this group live in ../styles/navigation.css.

function Count({ value }: { value: number | boolean }) {
  if (value === false) return null;
  if (value === true) return <span className="brutal-count brutal-count--dot" aria-hidden />;
  return <span className="brutal-count">{value > 99 ? '99+' : value}</span>;
}

/* -------------------------------------------------------------------- Tabs */
function Tabs({ tabs, selectedKey, defaultSelectedKey, onSelectionChange, 'aria-label': ariaLabel }: TabsProps) {
  return (
    <RTabs
      className="brutal-tabs"
      selectedKey={selectedKey}
      defaultSelectedKey={defaultSelectedKey ?? (selectedKey === undefined ? tabs.find((t) => !t.isDisabled)?.id : undefined)}
      onSelectionChange={(k) => onSelectionChange?.(k as Key)}
    >
      <TabList className="brutal-tabs__list" aria-label={ariaLabel ?? 'Tabs'}>
        {tabs.map((t) => (
          <Tab key={t.id} id={t.id} isDisabled={t.isDisabled} className="brutal-tabs__tab">
            {t.icon && <span className="brutal-tabs__icon">{t.icon}</span>}
            <span>{t.label}</span>
            {t.badge !== undefined && <Count value={t.badge} />}
          </Tab>
        ))}
      </TabList>
      {tabs.map((t) => (
        <TabPanel key={t.id} id={t.id} className="brutal-tabs__panel">
          {t.content}
        </TabPanel>
      ))}
    </RTabs>
  );
}

/* ------------------------------------------------------------------ TabBar */
function TabBar({ items, selectedKey, defaultSelectedKey, onSelectionChange, 'aria-label': ariaLabel }: TabBarProps) {
  return (
    <RTabs
      className="brutal-tabbar"
      selectedKey={selectedKey}
      defaultSelectedKey={defaultSelectedKey ?? (selectedKey === undefined ? items[0]?.id : undefined)}
      onSelectionChange={(k) => onSelectionChange?.(k as Key)}
    >
      <TabList className="brutal-tabbar__list" aria-label={ariaLabel ?? 'Navigation'}>
          {items.map((it) => (
            <Tab key={it.id} id={it.id} className="brutal-tabbar__cell">
              {({ isSelected }) => (
                <>
                  <span className="brutal-tabbar__icon">
                    {isSelected && it.selectedIcon ? it.selectedIcon : it.icon}
                    {it.badge !== undefined && <Count value={it.badge} />}
                  </span>
                  <span className="brutal-tabbar__label">{it.label}</span>
                </>
              )}
            </Tab>
          ))}
      </TabList>
    </RTabs>
  );
}

/* ----------------------------------------------------------------- Sidebar */
function Sidebar({
  sections,
  selectedKey,
  defaultSelectedKey,
  onSelectionChange,
  header,
  footer,
  isCollapsed,
  'aria-label': ariaLabel,
}: SidebarProps) {
  return (
    <nav className={cx('brutal-sidebar', isCollapsed && 'brutal-sidebar--collapsed')} aria-label={ariaLabel ?? 'Sidebar'}>
      {header && <div className="brutal-sidebar__header">{header}</div>}
      <ListBox
        className="brutal-sidebar__list"
        aria-label={ariaLabel ?? 'Sidebar'}
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={selectedKey === undefined ? undefined : [selectedKey]}
        defaultSelectedKeys={defaultSelectedKey === undefined ? undefined : [defaultSelectedKey]}
        onSelectionChange={(keys) => {
          const k = keys === 'all' ? undefined : [...keys][0];
          if (k !== undefined) onSelectionChange?.(k as Key);
        }}
      >
        {sections.map((s, i) => (
          <ListBoxSection key={s.title ?? i} className="brutal-sidebar__section">
            {s.title && <Header className="brutal-sidebar__title">{s.title}</Header>}
            {s.items.map((it) => (
              <ListBoxItem key={it.id} id={it.id} textValue={it.label} aria-label={it.label} className="brutal-sidebar__item">
                {it.icon && <span className="brutal-sidebar__icon">{it.icon}</span>}
                <span className="brutal-sidebar__label">{it.label}</span>
                {it.badge !== undefined && <span className="brutal-count">{it.badge}</span>}
              </ListBoxItem>
            ))}
          </ListBoxSection>
        ))}
      </ListBox>
      {footer && <div className="brutal-sidebar__footer">{footer}</div>}
    </nav>
  );
}

/* ------------------------------------------------------------------ NavBar */
function NavBar({ title, subtitle, leading, actions, size = 'small', search }: NavBarProps) {
  const large = size === 'large';
  return (
    <header className={cx('brutal-navbar', `brutal-navbar--${size}`)}>
      <div className="brutal-navbar__row">
        {leading && <div className="brutal-navbar__leading">{leading}</div>}
        <div className="brutal-navbar__titles">
          {!large && <h1 className="brutal-navbar__title">{title}</h1>}
          {subtitle && !large && <p className="brutal-navbar__subtitle">{subtitle}</p>}
        </div>
        {actions && <div className="brutal-navbar__actions">{actions}</div>}
      </div>
      {large && (
        <div className="brutal-navbar__big">
          <h1 className="brutal-navbar__title">{title}</h1>
          {subtitle && <p className="brutal-navbar__subtitle">{subtitle}</p>}
        </div>
      )}
      {search && <div className="brutal-navbar__search">{search}</div>}
    </header>
  );
}

/* ------------------------------------------------------------- Breadcrumbs */
function Breadcrumbs({ items, onAction }: BreadcrumbsProps) {
  return (
    <RBreadcrumbs className="brutal-crumbs" onAction={(k) => onAction?.(k as Key)}>
      {items.map((it) => (
        <Breadcrumb key={it.id} id={it.id} className="brutal-crumbs__item">
          <RLink href={it.href} className="brutal-crumbs__link">
            {it.label}
          </RLink>
          <span className="brutal-crumbs__sep" aria-hidden>
            /
          </span>
        </Breadcrumb>
      ))}
    </RBreadcrumbs>
  );
}

/* -------------------------------------------------------------- Pagination */
function Pagination({ page, totalPages, onPageChange, siblingCount = 1 }: PaginationProps) {
  const go = (p: number) => onPageChange(Math.min(Math.max(1, p), totalPages));
  return (
    <nav aria-label="Pagination" className="brutal-pager">
      <RButton className="brutal-pager__cell" aria-label="Previous page" isDisabled={page <= 1} onPress={() => go(page - 1)}>
        <Icon name="chevronStart" size={18} />
      </RButton>
      {pageRange(page, totalPages, siblingCount).map((p, i) =>
        p === 'gap' ? (
          <span key={`g${i}`} className="brutal-pager__gap" aria-hidden>
            ..
          </span>
        ) : (
          <RButton
            key={p}
            className="brutal-pager__cell brutal-pager__page"
            aria-label={`Page ${p}`}
            aria-current={p === page ? 'page' : undefined}
            data-current={p === page || undefined}
            onPress={() => go(p)}
          >
            {p}
          </RButton>
        ),
      )}
      <RButton className="brutal-pager__cell" aria-label="Next page" isDisabled={page >= totalPages} onPress={() => go(page + 1)}>
        <Icon name="chevronEnd" size={18} />
      </RButton>
    </nav>
  );
}

/* ----------------------------------------------------------------- Toolbar */
function Toolbar({ 'aria-label': ariaLabel, children, orientation = 'horizontal' }: ToolbarProps) {
  return (
    <RToolbar className="brutal-toolbar" aria-label={ariaLabel} orientation={orientation}>
      {children}
    </RToolbar>
  );
}

/* ------------------------------------------------------------------- Steps */
function Steps({ steps, currentKey, onStepPress, orientation = 'horizontal', 'aria-label': ariaLabel }: StepsProps) {
  const cur = Math.max(0, steps.findIndex((s) => s.id === currentKey));
  return (
    <ol className={cx('brutal-steps', `brutal-steps--${orientation}`)} aria-label={ariaLabel ?? 'Progress'}>
      {steps.map((s, i) => {
        const state = i < cur ? 'complete' : i === cur ? 'current' : 'upcoming';
        const body = (
          <>
            <span className="brutal-steps__badge">{state === 'complete' ? <Icon name="check" size={16} /> : i + 1}</span>
            <span className="brutal-steps__text">
              <span className="brutal-steps__label">{s.label}</span>
              {s.description && <span className="brutal-steps__desc">{s.description}</span>}
            </span>
          </>
        );
        return (
          <li key={s.id} className="brutal-steps__item" data-state={state} aria-current={state === 'current' ? 'step' : undefined}>
            {onStepPress ? (
              <RButton className="brutal-steps__btn" onPress={() => onStepPress(s.id)}>
                {body}
              </RButton>
            ) : (
              <div className="brutal-steps__btn">{body}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/* -------------------------------------------------------------------- Link */
function Link({ children, href, onPress, isExternal }: LinkProps) {
  return (
    <RLink
      className="brutal-link"
      href={href}
      onPress={onPress}
      {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {children}
      {isExternal && (
        <span className="brutal-link__ext" aria-hidden>
          ↗
        </span>
      )}
    </RLink>
  );
}

export const navigation: Partial<ThemeComponents> = {
  Tabs,
  TabBar,
  Sidebar,
  NavBar,
  Breadcrumbs,
  Pagination,
  Toolbar,
  Steps,
  Link,
};
