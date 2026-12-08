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
import { Icon } from '@shapeshift/core';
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
} from '@shapeshift/core';
import { cx } from '../lib/parts';
import { Launch, StepIcon } from '../lib/navigation-icons';

// Carbon: Tabs, TabBar, Sidebar, NavBar, Breadcrumbs, Pagination, Toolbar, Steps, Link. Styles in ../styles/navigation.css.
//
//   Tabs        Carbon Tabs. variant primary (default) = line tabs, secondary = contained tabs.
//   TabBar      Carbon has no bottom tab bar; this is a flat 48px bar of icon + label cells in Carbon's tab language.
//   Sidebar     UI Shell SideNav (16rem, 3rem when collapsed, 32px links, 3px interactive bar on the current one).
//   NavBar      UI Shell Header: 48px g100 bar in both schemes. 'large' adds a page-header band below the bar.
//   Breadcrumbs Breadcrumb, "/" separators.
//   Pagination  Pagination's right half: page select, "of N pages", previous / next. No items-per-page (contract has no item count).
//   Toolbar     DataTable toolbar: 48px, layer background.
//   Steps       ProgressIndicator.   Link   Link (inline, external adds the Launch icon).

function Count({ value }: { value: number | boolean }) {
  if (value === false) return null;
  if (value === true) return <span className="carbon-count carbon-count--dot" aria-hidden />;
  return <span className="carbon-count">{value > 99 ? '99+' : value}</span>;
}

/* -------------------------------------------------------------------- Tabs */
function Tabs({ tabs, selectedKey, defaultSelectedKey, onSelectionChange, variant, 'aria-label': ariaLabel }: TabsProps) {
  return (
    <RTabs
      className={cx('carbon-tabs', variant === 'secondary' && 'carbon-tabs--contained')}
      selectedKey={selectedKey}
      defaultSelectedKey={defaultSelectedKey ?? (selectedKey === undefined ? tabs.find((t) => !t.isDisabled)?.id : undefined)}
      onSelectionChange={(k) => onSelectionChange?.(k as Key)}
    >
      <TabList className="carbon-tabs__list" aria-label={ariaLabel ?? 'Tabs'}>
        {tabs.map((t) => (
          <Tab key={t.id} id={t.id} isDisabled={t.isDisabled} className="carbon-tabs__tab">
            {t.icon && <span className="carbon-tabs__icon">{t.icon}</span>}
            <span className="carbon-tabs__label">{t.label}</span>
            {t.badge !== undefined && <Count value={t.badge} />}
          </Tab>
        ))}
      </TabList>
      {tabs.map((t) => (
        <TabPanel key={t.id} id={t.id} className="carbon-tabs__panel">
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
      className="carbon-tabbar"
      selectedKey={selectedKey}
      defaultSelectedKey={defaultSelectedKey ?? (selectedKey === undefined ? items[0]?.id : undefined)}
      onSelectionChange={(k) => onSelectionChange?.(k as Key)}
    >
      <TabList className="carbon-tabbar__list" aria-label={ariaLabel ?? 'Navigation'}>
        {items.map((it) => (
          <Tab key={it.id} id={it.id} className="carbon-tabbar__cell">
            {({ isSelected }) => (
              <>
                <span className="carbon-tabbar__icon">
                  {isSelected && it.selectedIcon ? it.selectedIcon : it.icon}
                  {it.badge !== undefined && <Count value={it.badge} />}
                </span>
                <span className="carbon-tabbar__label">{it.label}</span>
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
    <nav className={cx('carbon-sidenav', isCollapsed && 'carbon-sidenav--collapsed')} aria-label={ariaLabel ?? 'Sidebar'}>
      {header && <div className="carbon-sidenav__header">{header}</div>}
      <ListBox
        className="carbon-sidenav__list"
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
          <ListBoxSection key={s.title ?? i} className="carbon-sidenav__section">
            {s.title && <Header className="carbon-sidenav__title">{s.title}</Header>}
            {s.items.map((it) => (
              <ListBoxItem key={it.id} id={it.id} textValue={it.label} aria-label={it.label} className="carbon-sidenav__item">
                {it.icon && <span className="carbon-sidenav__icon">{it.icon}</span>}
                <span className="carbon-sidenav__label">{it.label}</span>
                {it.badge !== undefined && <span className="carbon-sidenav__badge">{it.badge}</span>}
              </ListBoxItem>
            ))}
          </ListBoxSection>
        ))}
      </ListBox>
      {footer && <div className="carbon-sidenav__footer">{footer}</div>}
    </nav>
  );
}

/* ------------------------------------------------------------------ NavBar */
function NavBar({ title, subtitle, leading, actions, size = 'small', search }: NavBarProps) {
  const large = size === 'large';
  return (
    <header className={cx('carbon-header', `carbon-header--${size}`)}>
      <div className="carbon-header__bar">
        {leading && <div className="carbon-header__leading">{leading}</div>}
        {!large && (
          <div className="carbon-header__name">
            <span className="carbon-header__title">{title}</span>
            {subtitle && size === 'medium' && <span className="carbon-header__prefix">{subtitle}</span>}
          </div>
        )}
        {actions && <div className="carbon-header__actions">{actions}</div>}
      </div>
      {large && (
        <div className="carbon-header__band">
          <h1 className="carbon-header__big">{title}</h1>
          {subtitle && <p className="carbon-header__sub">{subtitle}</p>}
        </div>
      )}
      {search && <div className="carbon-header__search">{search}</div>}
    </header>
  );
}

/* ------------------------------------------------------------- Breadcrumbs */
function Breadcrumbs({ items, onAction }: BreadcrumbsProps) {
  return (
    <RBreadcrumbs className="carbon-crumbs" onAction={(k) => onAction?.(k as Key)}>
      {items.map((it) => (
        <Breadcrumb key={it.id} id={it.id} className="carbon-crumbs__item">
          <RLink href={it.href} className="carbon-crumbs__link">
            {it.label}
          </RLink>
        </Breadcrumb>
      ))}
    </RBreadcrumbs>
  );
}

/* -------------------------------------------------------------- Pagination */
function Pagination({ page, totalPages, onPageChange, siblingCount = 1 }: PaginationProps) {
  const go = (p: number) => onPageChange(Math.min(Math.max(1, p), totalPages));
  // Carbon renders the page picker as a native <select>; with many pages it lists every page.
  // siblingCount is unused: the select replaces the numbered buttons.
  void siblingCount;
  return (
    <nav aria-label="Pagination" className="carbon-pager">
      <div className="carbon-pager__right">
        <div className="carbon-pager__select">
          <select
            className="carbon-pager__input"
            aria-label={`Page number, of ${totalPages} pages`}
            value={page}
            onChange={(e) => go(Number(e.target.value))}
          >
            {Array.from({ length: totalPages }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </select>
          <span className="carbon-pager__chev" aria-hidden>
            <Icon name="chevronDown" size={16} />
          </span>
        </div>
        <span className="carbon-pager__text">of {totalPages} pages</span>
        <RButton className="carbon-pager__btn" aria-label="Previous page" isDisabled={page <= 1} onPress={() => go(page - 1)}>
          <Icon name="chevronStart" size={16} />
        </RButton>
        <RButton className="carbon-pager__btn" aria-label="Next page" isDisabled={page >= totalPages} onPress={() => go(page + 1)}>
          <Icon name="chevronEnd" size={16} />
        </RButton>
      </div>
    </nav>
  );
}

/* ----------------------------------------------------------------- Toolbar */
function Toolbar({ 'aria-label': ariaLabel, children, orientation = 'horizontal' }: ToolbarProps) {
  return (
    <RToolbar className="carbon-toolbar" aria-label={ariaLabel} orientation={orientation}>
      {children}
    </RToolbar>
  );
}

/* ------------------------------------------------------------------- Steps */
function Steps({ steps, currentKey, onStepPress, orientation = 'horizontal', 'aria-label': ariaLabel }: StepsProps) {
  const cur = Math.max(0, steps.findIndex((s) => s.id === currentKey));
  return (
    <ol className={cx('carbon-steps', `carbon-steps--${orientation}`)} aria-label={ariaLabel ?? 'Progress'}>
      {steps.map((s, i) => {
        const state = i < cur ? 'complete' : i === cur ? 'current' : 'upcoming';
        const text = (
          <span className="carbon-steps__text">
            <span className="carbon-steps__label">{s.label}</span>
            {s.description && <span className="carbon-steps__desc">{s.description}</span>}
          </span>
        );
        return (
          <li key={s.id} className="carbon-steps__item" data-state={state} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="carbon-steps__head">
              <StepIcon state={state} />
              <span className="carbon-steps__line" aria-hidden />
            </span>
            {onStepPress ? (
              <RButton className="carbon-steps__btn" onPress={() => onStepPress(s.id)}>
                {text}
              </RButton>
            ) : (
              <div className="carbon-steps__btn">{text}</div>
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
    <RLink className="carbon-link" href={href} onPress={onPress} {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {children}
      {isExternal && (
        <span className="carbon-link__icon">
          <Launch />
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
