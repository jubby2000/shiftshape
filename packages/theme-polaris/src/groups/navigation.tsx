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
import { clampPage } from '../lib/navigation-pages';

// Polaris: Tabs, TabBar, Sidebar (Navigation), NavBar (Page header), Breadcrumbs, Pagination, Toolbar,
// Steps, Link. Styles in ../styles/navigation.css.
//
// Polaris has no TabBar, Toolbar or Steps. TabBar follows the Shopify mobile admin bottom bar, Toolbar is a
// ButtonGroup row, Steps follows the setup-guide step markers. Breadcrumbs: polaris-react only has a back
// button; the contract wants a trail, so this is a text trail with Polaris link colours.

function Count({ value }: { value: number | boolean }) {
  if (value === false) return null;
  if (value === true) return <span className="polaris-count polaris-count--dot" aria-hidden />;
  return <span className="polaris-count">{value > 99 ? '99+' : value}</span>;
}

/* -------------------------------------------------------------------- Tabs */
function Tabs({ tabs, selectedKey, defaultSelectedKey, onSelectionChange, 'aria-label': ariaLabel }: TabsProps) {
  return (
    <RTabs
      className="polaris-tabs"
      selectedKey={selectedKey}
      defaultSelectedKey={defaultSelectedKey ?? (selectedKey === undefined ? tabs.find((t) => !t.isDisabled)?.id : undefined)}
      onSelectionChange={(k) => onSelectionChange?.(k as Key)}
    >
      <TabList className="polaris-tabs__list" aria-label={ariaLabel ?? 'Tabs'}>
        {tabs.map((t) => (
          <Tab key={t.id} id={t.id} isDisabled={t.isDisabled} className="polaris-tabs__tab">
            {t.icon && <span className="polaris-tabs__icon">{t.icon}</span>}
            <span>{t.label}</span>
            {t.badge !== undefined && <Count value={t.badge} />}
          </Tab>
        ))}
      </TabList>
      {tabs.map((t) => (
        <TabPanel key={t.id} id={t.id} className="polaris-tabs__panel">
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
      className="polaris-tabbar"
      selectedKey={selectedKey}
      defaultSelectedKey={defaultSelectedKey ?? (selectedKey === undefined ? items[0]?.id : undefined)}
      onSelectionChange={(k) => onSelectionChange?.(k as Key)}
    >
      <TabList className="polaris-tabbar__list" aria-label={ariaLabel ?? 'Navigation'}>
        {items.map((it) => (
          <Tab key={it.id} id={it.id} className="polaris-tabbar__cell">
            {({ isSelected }) => (
              <>
                <span className="polaris-tabbar__icon">
                  {isSelected && it.selectedIcon ? it.selectedIcon : it.icon}
                  {it.badge !== undefined && <Count value={it.badge} />}
                </span>
                <span className="polaris-tabbar__label">{it.label}</span>
              </>
            )}
          </Tab>
        ))}
      </TabList>
    </RTabs>
  );
}

/* ----------------------------------------------------------------- Sidebar */
function Sidebar({ sections, selectedKey, defaultSelectedKey, onSelectionChange, header, footer, isCollapsed, 'aria-label': ariaLabel }: SidebarProps) {
  return (
    <nav className={cx('polaris-sidebar', isCollapsed && 'polaris-sidebar--collapsed')} aria-label={ariaLabel ?? 'Sidebar'}>
      {header && <div className="polaris-sidebar__header">{header}</div>}
      <ListBox
        className="polaris-sidebar__list"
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
          <ListBoxSection key={s.title ?? i} className="polaris-sidebar__section">
            {s.title && <Header className="polaris-sidebar__title">{s.title}</Header>}
            {s.items.map((it) => (
              <ListBoxItem key={it.id} id={it.id} textValue={it.label} aria-label={it.label} className="polaris-sidebar__item">
                {it.icon && <span className="polaris-sidebar__icon">{it.icon}</span>}
                <span className="polaris-sidebar__label">{it.label}</span>
                {it.badge !== undefined && <span className="polaris-sidebar__badge">{it.badge}</span>}
              </ListBoxItem>
            ))}
          </ListBoxSection>
        ))}
      </ListBox>
      {footer && <div className="polaris-sidebar__footer">{footer}</div>}
    </nav>
  );
}

/* ------------------------------------------------------------------ NavBar */
function NavBar({ title, subtitle, leading, actions, size = 'small', search }: NavBarProps) {
  return (
    <header className={cx('polaris-navbar', `polaris-navbar--${size}`)}>
      <div className="polaris-navbar__row">
        {leading && <div className="polaris-navbar__leading">{leading}</div>}
        <div className="polaris-navbar__titles">
          <h1 className="polaris-navbar__title">{title}</h1>
          {subtitle && <p className="polaris-navbar__subtitle">{subtitle}</p>}
        </div>
        {actions && <div className="polaris-navbar__actions">{actions}</div>}
      </div>
      {search && <div className="polaris-navbar__search">{search}</div>}
    </header>
  );
}

/* ------------------------------------------------------------- Breadcrumbs */
function Breadcrumbs({ items, onAction }: BreadcrumbsProps) {
  return (
    <RBreadcrumbs className="polaris-crumbs" onAction={(k) => onAction?.(k as Key)}>
      {items.map((it) => (
        <Breadcrumb key={it.id} id={it.id} className="polaris-crumbs__item">
          <RLink href={it.href} className="polaris-crumbs__link">
            {it.label}
          </RLink>
          <span className="polaris-crumbs__sep" aria-hidden>
            <Icon name="chevronEnd" size={16} />
          </span>
        </Breadcrumb>
      ))}
    </RBreadcrumbs>
  );
}

/* -------------------------------------------------------------- Pagination */
// shortcut: Polaris Pagination is a previous/next pair, so siblingCount is ignored and no page numbers show.
function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  const go = (p: number) => onPageChange(clampPage(p, totalPages));
  const btn = 'polaris-button polaris-button--secondary polaris-button--md polaris-button--icon polaris-seg__item';
  return (
    <nav aria-label="Pagination" className="polaris-pager">
      <div className="polaris-seg">
        <RButton className={btn} aria-label="Previous page" isDisabled={page <= 1} onPress={() => go(page - 1)}>
          <span className="polaris-button__icon">
            <Icon name="chevronStart" size={20} />
          </span>
        </RButton>
        <RButton className={btn} aria-label="Next page" isDisabled={page >= totalPages} onPress={() => go(page + 1)}>
          <span className="polaris-button__icon">
            <Icon name="chevronEnd" size={20} />
          </span>
        </RButton>
      </div>
      <span className="polaris-pager__label" aria-live="polite">
        Page {page} of {totalPages}
      </span>
    </nav>
  );
}

/* ----------------------------------------------------------------- Toolbar */
function Toolbar({ 'aria-label': ariaLabel, children, orientation = 'horizontal' }: ToolbarProps) {
  return (
    <RToolbar className="polaris-toolbar" aria-label={ariaLabel} orientation={orientation}>
      {children}
    </RToolbar>
  );
}

/* ------------------------------------------------------------------- Steps */
function Steps({ steps, currentKey, onStepPress, orientation = 'horizontal', 'aria-label': ariaLabel }: StepsProps) {
  const cur = Math.max(0, steps.findIndex((s) => s.id === currentKey));
  return (
    <ol className={cx('polaris-steps', `polaris-steps--${orientation}`)} aria-label={ariaLabel ?? 'Progress'}>
      {steps.map((s, i) => {
        const state = i < cur ? 'complete' : i === cur ? 'current' : 'upcoming';
        const body = (
          <>
            <span className="polaris-steps__marker" aria-hidden>
              {state === 'complete' ? <Icon name="check" size={16} /> : state === 'current' ? <span className="polaris-steps__dot" /> : null}
            </span>
            <span className="polaris-steps__text">
              <span className="polaris-steps__label">{s.label}</span>
              {s.description && <span className="polaris-steps__desc">{s.description}</span>}
            </span>
          </>
        );
        return (
          <li key={s.id} className="polaris-steps__item" data-state={state} aria-current={state === 'current' ? 'step' : undefined}>
            {onStepPress ? (
              <RButton className="polaris-steps__btn" onPress={() => onStepPress(s.id)}>
                {body}
              </RButton>
            ) : (
              <div className="polaris-steps__btn">{body}</div>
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
    <RLink className="polaris-link" href={href} onPress={onPress} {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {children}
      {isExternal && (
        <svg className="polaris-link__ext" viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M11.5 4.5h4v4M15.5 4.5l-6 6M13.5 11v3.5a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1H9" />
        </svg>
      )}
    </RLink>
  );
}

export const navigation: Partial<ThemeComponents> = { Tabs, TabBar, Sidebar, NavBar, Breadcrumbs, Pagination, Toolbar, Steps, Link };
