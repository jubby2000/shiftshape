'use client';
import { useState } from 'react';
import {
  Breadcrumb,
  Breadcrumbs as RBreadcrumbs,
  Button as RButton,
  Disclosure,
  DisclosurePanel,
  Header,
  Heading,
  Link as RLink,
  ListBox,
  ListBoxItem,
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
import { pageRange } from '../lib/navigation-pages';

// Linear: Tabs, TabBar, Sidebar, NavBar, Breadcrumbs, Pagination, Toolbar, Steps, Link. Styles in ../styles/navigation.css.
// Measured on linear.app's shipped CSS: sidebar row 28px / gap 8 / 13px / 510; view header 44px
// with a hairline bottom border and 24px leading inset; breadcrumb and pill buttons 28px.

/** Count / dot shown on tabs and tab-bar items. Linear counts are plain muted numerals, not pills. */
function Count({ value }: { value: number | boolean }) {
  if (value === false) return null;
  if (value === true) return <span className="ln-count ln-count--dot" aria-hidden />;
  return <span className="ln-count">{value > 99 ? '99+' : value}</span>;
}

/* -------------------------------------------------------------------- Tabs */
/** Linear's view tabs (All issues / Active / Backlog): 24px text pills, the selected one a subtle fill. */
function Tabs({ tabs, selectedKey, defaultSelectedKey, onSelectionChange, 'aria-label': ariaLabel }: TabsProps) {
  return (
    <RTabs
      className="ln-tabs"
      selectedKey={selectedKey}
      defaultSelectedKey={defaultSelectedKey ?? (selectedKey === undefined ? tabs.find((t) => !t.isDisabled)?.id : undefined)}
      onSelectionChange={(k) => onSelectionChange?.(k as Key)}
    >
      <TabList className="ln-tabs__list" aria-label={ariaLabel ?? 'Tabs'}>
        {tabs.map((t) => (
          <Tab key={t.id} id={t.id} isDisabled={t.isDisabled} className="ln-focusable ln-tabs__tab">
            {t.icon && <span className="ln-tabs__icon">{t.icon}</span>}
            <span>{t.label}</span>
            {t.badge !== undefined && <Count value={t.badge} />}
          </Tab>
        ))}
      </TabList>
      {tabs.map((t) => (
        <TabPanel key={t.id} id={t.id} className="ln-tabs__panel">
          {t.content}
        </TabPanel>
      ))}
    </RTabs>
  );
}

/* ------------------------------------------------------------------ TabBar */
/** Linear mobile's bottom bar: icon over a 10px label, selected in primary text, rest tertiary. */
function TabBar({ items, selectedKey, defaultSelectedKey, onSelectionChange, 'aria-label': ariaLabel }: TabBarProps) {
  return (
    <RTabs
      className="ln-tabbar"
      selectedKey={selectedKey}
      defaultSelectedKey={defaultSelectedKey ?? (selectedKey === undefined ? items[0]?.id : undefined)}
      onSelectionChange={(k) => onSelectionChange?.(k as Key)}
    >
      <TabList className="ln-tabbar__list" aria-label={ariaLabel ?? 'Navigation'}>
        {items.map((it) => (
          <Tab key={it.id} id={it.id} className="ln-focusable ln-tabbar__cell">
            {({ isSelected }) => (
              <>
                <span className="ln-tabbar__icon">
                  {isSelected && it.selectedIcon ? it.selectedIcon : it.icon}
                  {it.badge !== undefined && it.badge !== false && (
                    <span className={cx('ln-tabbar__badge', it.badge === true && 'ln-tabbar__badge--dot')}>
                      {it.badge === true ? null : it.badge > 99 ? '99+' : it.badge}
                    </span>
                  )}
                </span>
                <span className="ln-tabbar__label">{it.label}</span>
              </>
            )}
          </Tab>
        ))}
      </TabList>
    </RTabs>
  );
}

/* ----------------------------------------------------------------- Sidebar */
type SidebarSection = SidebarProps['sections'][number];

function SidebarList({
  section,
  label,
  selected,
  onSelect,
}: {
  section: SidebarSection;
  label: string;
  selected: Key | undefined;
  onSelect: (k: Key) => void;
}) {
  const own = section.items.some((it) => it.id === selected);
  return (
    <ListBox
      className="ln-sidebar__list"
      aria-label={label}
      selectionMode="single"
      disallowEmptySelection={own}
      selectedKeys={own && selected !== undefined ? [selected] : []}
      onSelectionChange={(keys) => {
        const k = keys === 'all' ? undefined : [...keys][0];
        if (k !== undefined) onSelect(k as Key);
      }}
    >
      {section.items.map((it) => (
        <ListBoxItem key={it.id} id={it.id} textValue={it.label} aria-label={it.label} className="ln-focusable ln-sidebar__item">
          {it.icon && <span className="ln-sidebar__icon">{it.icon}</span>}
          <span className="ln-sidebar__label">{it.label}</span>
          {it.badge !== undefined && <span className="ln-sidebar__count">{it.badge}</span>}
        </ListBoxItem>
      ))}
    </ListBox>
  );
}

/** Linear's left sidebar. Titled sections (teams) fold with a disclosure chevron that shows on hover. */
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
  const [inner, setInner] = useState<Key | undefined>(defaultSelectedKey ?? sections[0]?.items[0]?.id);
  const selected = selectedKey ?? inner;
  const select = (k: Key) => {
    setInner(k);
    onSelectionChange?.(k);
  };
  const name = ariaLabel ?? 'Sidebar';
  return (
    <nav className={cx('ln-sidebar', isCollapsed && 'ln-sidebar--collapsed')} aria-label={name}>
      {header && <div className="ln-sidebar__header">{header}</div>}
      <div className="ln-sidebar__scroll">
        {sections.map((s, i) =>
          s.title && !isCollapsed ? (
            <Disclosure key={s.title} defaultExpanded className="ln-sidebar__section">
              <Heading level={2} className="ln-sidebar__heading">
                <RButton slot="trigger" className="ln-focusable ln-sidebar__title">
                  <span>{s.title}</span>
                  <span className="ln-sidebar__fold" aria-hidden>
                    <Icon name="chevronDown" size={12} />
                  </span>
                </RButton>
              </Heading>
              <DisclosurePanel className="ln-sidebar__panel">
                <SidebarList section={s} label={`${name}: ${s.title}`} selected={selected} onSelect={select} />
              </DisclosurePanel>
            </Disclosure>
          ) : (
            <div key={s.title ?? i} className="ln-sidebar__section">
              {s.title && <Header className="ln-sidebar__rule" />}
              <SidebarList section={s} label={s.title ? `${name}: ${s.title}` : name} selected={selected} onSelect={select} />
            </div>
          ),
        )}
      </div>
      {footer && <div className="ln-sidebar__footer">{footer}</div>}
    </nav>
  );
}

/* ------------------------------------------------------------------ NavBar */
/** The top bar of a Linear view: 44px, title in 13px / 510 with the subtitle muted beside it. */
function NavBar({ title, subtitle, leading, actions, size = 'small', search }: NavBarProps) {
  const large = size === 'large';
  return (
    <header className={cx('ln-navbar', `ln-navbar--${size}`)}>
      <div className="ln-navbar__row">
        {leading && <div className="ln-navbar__leading">{leading}</div>}
        <div className="ln-navbar__titles">
          {!large && <h1 className="ln-navbar__title">{title}</h1>}
          {subtitle && !large && <p className="ln-navbar__subtitle">{subtitle}</p>}
        </div>
        {actions && <div className="ln-navbar__actions">{actions}</div>}
      </div>
      {large && (
        <div className="ln-navbar__big">
          <h1 className="ln-navbar__title">{title}</h1>
          {subtitle && <p className="ln-navbar__subtitle">{subtitle}</p>}
        </div>
      )}
      {search && <div className="ln-navbar__search">{search}</div>}
    </header>
  );
}

/* ------------------------------------------------------------- Breadcrumbs */
function Breadcrumbs({ items, onAction }: BreadcrumbsProps) {
  return (
    <RBreadcrumbs className="ln-crumbs" onAction={(k) => onAction?.(k as Key)}>
      {items.map((it) => (
        <Breadcrumb key={it.id} id={it.id} className="ln-crumbs__item">
          <RLink href={it.href} className="ln-focusable ln-crumbs__link">
            {it.label}
          </RLink>
          <span className="ln-crumbs__sep" aria-hidden>
            <Icon name="chevronEnd" size={12} />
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
    <nav aria-label="Pagination" className="ln-pager">
      <RButton className="ln-focusable ln-pager__cell" aria-label="Previous page" isDisabled={page <= 1} onPress={() => go(page - 1)}>
        <Icon name="chevronStart" size={16} />
      </RButton>
      {pageRange(page, totalPages, siblingCount).map((p, i) =>
        p === 'gap' ? (
          <span key={`g${i}`} className="ln-pager__gap" aria-hidden>
            …
          </span>
        ) : (
          <RButton
            key={p}
            className="ln-focusable ln-pager__cell ln-pager__page"
            aria-label={`Page ${p}`}
            aria-current={p === page ? 'page' : undefined}
            data-current={p === page || undefined}
            onPress={() => go(p)}
          >
            {p}
          </RButton>
        ),
      )}
      <RButton className="ln-focusable ln-pager__cell" aria-label="Next page" isDisabled={page >= totalPages} onPress={() => go(page + 1)}>
        <Icon name="chevronEnd" size={16} />
      </RButton>
    </nav>
  );
}

/* ----------------------------------------------------------------- Toolbar */
function Toolbar({ 'aria-label': ariaLabel, children, orientation = 'horizontal' }: ToolbarProps) {
  return (
    <RToolbar className="ln-toolbar" aria-label={ariaLabel} orientation={orientation}>
      {children}
    </RToolbar>
  );
}

/* ------------------------------------------------------------------- Steps */
function Steps({ steps, currentKey, onStepPress, orientation = 'horizontal', 'aria-label': ariaLabel }: StepsProps) {
  const cur = Math.max(0, steps.findIndex((s) => s.id === currentKey));
  return (
    <ol className={cx('ln-steps', `ln-steps--${orientation}`)} aria-label={ariaLabel ?? 'Progress'}>
      {steps.map((s, i) => {
        const state = i < cur ? 'complete' : i === cur ? 'current' : 'upcoming';
        const body = (
          <>
            <span className="ln-steps__badge">{state === 'complete' ? <Icon name="check" size={12} /> : i + 1}</span>
            <span className="ln-steps__text">
              <span className="ln-steps__label">{s.label}</span>
              {s.description && <span className="ln-steps__desc">{s.description}</span>}
            </span>
          </>
        );
        return (
          <li key={s.id} className="ln-steps__item" data-state={state} aria-current={state === 'current' ? 'step' : undefined}>
            {onStepPress ? (
              <RButton className="ln-focusable ln-steps__btn" onPress={() => onStepPress(s.id)}>
                {body}
              </RButton>
            ) : (
              <div className="ln-steps__btn">{body}</div>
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
    <RLink className="ln-focusable ln-link" href={href} onPress={onPress} {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {children}
      {isExternal && (
        <span className="ln-link__ext" aria-hidden>
          <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 2.5h5.5V8M9.25 2.75L2.5 9.5" />
          </svg>
        </span>
      )}
    </RLink>
  );
}

export const navigation: Partial<ThemeComponents> = { Tabs, TabBar, Sidebar, NavBar, Breadcrumbs, Pagination, Toolbar, Steps, Link };
