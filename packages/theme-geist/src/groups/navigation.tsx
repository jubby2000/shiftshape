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

// Geist: Tabs, TabBar, Sidebar, NavBar, Breadcrumbs, Pagination, Toolbar, Steps, Link.
// Styles in ../styles/navigation.css. Modeled on vercel.com/geist (tabs, pagination, link, steps) and the
// Vercel dashboard (project tabs with a 2px underline, 32px sidebar rows, slash breadcrumbs, 64px header).

/** Count pill (Tabs, Sidebar) or notification dot/badge (TabBar icon). */
function Count({ value, tone }: { value: number | boolean | string; tone?: 'accent' }) {
  if (value === false) return null;
  if (value === true) return <span className={cx('geist-count', 'geist-count--dot', tone && `geist-count--${tone}`)} aria-hidden />;
  return <span className={cx('geist-count', tone && `geist-count--${tone}`)}>{typeof value === 'number' && value > 99 ? '99+' : value}</span>;
}

/* -------------------------------------------------------------------- Tabs */
function Tabs({ tabs, selectedKey, defaultSelectedKey, onSelectionChange, 'aria-label': ariaLabel }: TabsProps) {
  return (
    <RTabs
      className="geist-tabs"
      selectedKey={selectedKey}
      defaultSelectedKey={defaultSelectedKey ?? (selectedKey === undefined ? tabs.find((t) => !t.isDisabled)?.id : undefined)}
      onSelectionChange={(k) => onSelectionChange?.(k as Key)}
    >
      <TabList className="geist-tabs__list" aria-label={ariaLabel ?? 'Tabs'}>
        {tabs.map((t) => (
          <Tab key={t.id} id={t.id} isDisabled={t.isDisabled} className="geist-tabs__tab">
            {t.icon && <span className="geist-tabs__icon">{t.icon}</span>}
            <span>{t.label}</span>
            {t.badge !== undefined && <Count value={t.badge} />}
          </Tab>
        ))}
      </TabList>
      {tabs.map((t) => (
        <TabPanel key={t.id} id={t.id} className="geist-tabs__panel">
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
      className="geist-tabbar"
      selectedKey={selectedKey}
      defaultSelectedKey={defaultSelectedKey ?? (selectedKey === undefined ? items[0]?.id : undefined)}
      onSelectionChange={(k) => onSelectionChange?.(k as Key)}
    >
      <TabList className="geist-tabbar__list" aria-label={ariaLabel ?? 'Navigation'}>
        {items.map((it) => (
          <Tab key={it.id} id={it.id} className="geist-tabbar__cell">
            {({ isSelected }) => (
              <>
                <span className="geist-tabbar__icon">
                  {isSelected && it.selectedIcon ? it.selectedIcon : it.icon}
                  {it.badge !== undefined && <Count value={it.badge} tone="accent" />}
                </span>
                <span className="geist-tabbar__label">{it.label}</span>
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
    <nav className={cx('geist-sidebar', isCollapsed && 'geist-sidebar--collapsed')} aria-label={ariaLabel ?? 'Sidebar'}>
      {header && <div className="geist-sidebar__header">{header}</div>}
      <ListBox
        className="geist-sidebar__list"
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
          <ListBoxSection key={s.title ?? i} className="geist-sidebar__section">
            {s.title && <Header className="geist-sidebar__title">{s.title}</Header>}
            {s.items.map((it) => (
              <ListBoxItem key={it.id} id={it.id} textValue={it.label} aria-label={it.label} className="geist-sidebar__item">
                {it.icon && <span className="geist-sidebar__icon">{it.icon}</span>}
                <span className="geist-sidebar__label">{it.label}</span>
                {it.badge !== undefined && <span className="geist-sidebar__badge">{it.badge}</span>}
              </ListBoxItem>
            ))}
          </ListBoxSection>
        ))}
      </ListBox>
      {footer && <div className="geist-sidebar__footer">{footer}</div>}
    </nav>
  );
}

/* ------------------------------------------------------------------ NavBar */
function NavBar({ title, subtitle, leading, actions, size = 'medium', search }: NavBarProps) {
  const large = size === 'large';
  return (
    <header className={cx('geist-navbar', `geist-navbar--${size}`)}>
      <div className="geist-navbar__row">
        {leading && <div className="geist-navbar__leading">{leading}</div>}
        <div className="geist-navbar__titles">
          {!large && <h1 className="geist-navbar__title">{title}</h1>}
          {subtitle && !large && <p className="geist-navbar__subtitle">{subtitle}</p>}
        </div>
        {actions && <div className="geist-navbar__actions">{actions}</div>}
      </div>
      {large && (
        <div className="geist-navbar__big">
          <h1 className="geist-navbar__title">{title}</h1>
          {subtitle && <p className="geist-navbar__subtitle">{subtitle}</p>}
        </div>
      )}
      {search && <div className="geist-navbar__search">{search}</div>}
    </header>
  );
}

/* ------------------------------------------------------------- Breadcrumbs */
function Breadcrumbs({ items, onAction }: BreadcrumbsProps) {
  return (
    <RBreadcrumbs className="geist-crumbs" onAction={(k) => onAction?.(k as Key)}>
      {items.map((it) => (
        <Breadcrumb key={it.id} id={it.id} className="geist-crumbs__item">
          <RLink href={it.href} className="geist-crumbs__link">
            {it.label}
          </RLink>
          <svg className="geist-crumbs__sep" viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden>
            <path d="M10.5 3.5l-5 9" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
          </svg>
        </Breadcrumb>
      ))}
    </RBreadcrumbs>
  );
}

/* -------------------------------------------------------------- Pagination */
function Pagination({ page, totalPages, onPageChange, siblingCount = 1 }: PaginationProps) {
  const go = (p: number) => onPageChange(Math.min(Math.max(1, p), totalPages));
  return (
    <nav aria-label="Pagination" className="geist-pager">
      <RButton className="geist-pager__cell geist-pager__step" aria-label="Previous page" isDisabled={page <= 1} onPress={() => go(page - 1)}>
        <Icon name="chevronStart" size={16} />
      </RButton>
      {pageRange(page, totalPages, siblingCount).map((p, i) =>
        p === 'gap' ? (
          <span key={`g${i}`} className="geist-pager__gap" aria-hidden>
            …
          </span>
        ) : (
          <RButton
            key={p}
            className="geist-pager__cell geist-pager__page"
            aria-label={`Page ${p}`}
            aria-current={p === page ? 'page' : undefined}
            data-current={p === page || undefined}
            onPress={() => go(p)}
          >
            {p}
          </RButton>
        ),
      )}
      <RButton className="geist-pager__cell geist-pager__step" aria-label="Next page" isDisabled={page >= totalPages} onPress={() => go(page + 1)}>
        <Icon name="chevronEnd" size={16} />
      </RButton>
    </nav>
  );
}

/* ----------------------------------------------------------------- Toolbar */
function Toolbar({ 'aria-label': ariaLabel, children, orientation = 'horizontal' }: ToolbarProps) {
  return (
    <RToolbar className="geist-toolbar" aria-label={ariaLabel} orientation={orientation}>
      {children}
    </RToolbar>
  );
}

/* ------------------------------------------------------------------- Steps */
function Steps({ steps, currentKey, onStepPress, orientation = 'horizontal', 'aria-label': ariaLabel }: StepsProps) {
  const cur = Math.max(0, steps.findIndex((s) => s.id === currentKey));
  return (
    <ol className={cx('geist-steps', `geist-steps--${orientation}`)} aria-label={ariaLabel ?? 'Progress'}>
      {steps.map((s, i) => {
        const state = i < cur ? 'complete' : i === cur ? 'current' : 'upcoming';
        const body = (
          <>
            <span className="geist-steps__dot">
              {state === 'complete' ? (
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden>
                  <path d="M3.5 8.4l3 3 6-6.4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                i + 1
              )}
            </span>
            <span className="geist-steps__text">
              <span className="geist-steps__label">{s.label}</span>
              {s.description && <span className="geist-steps__desc">{s.description}</span>}
            </span>
          </>
        );
        return (
          <li key={s.id} className="geist-steps__item" data-state={state} aria-current={state === 'current' ? 'step' : undefined}>
            {onStepPress ? (
              <RButton className="geist-steps__btn" onPress={() => onStepPress(s.id)}>
                {body}
              </RButton>
            ) : (
              <div className="geist-steps__btn">{body}</div>
            )}
            {i < steps.length - 1 && <span className="geist-steps__line" aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}

/* -------------------------------------------------------------------- Link */
function Link({ children, href, onPress, isExternal }: LinkProps) {
  return (
    <RLink className="geist-link" href={href} onPress={onPress} {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {children}
      {isExternal && (
        <svg className="geist-link__ext" viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden>
          <path d="M5 3.5h7.5V11M12.5 3.5L3.5 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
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
