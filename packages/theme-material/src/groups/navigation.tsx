'use client';
import { useRef } from 'react';
import {
  Breadcrumb,
  Breadcrumbs as RACBreadcrumbs,
  Button as RACButton,
  Header,
  Link as RACLink,
  ListBox,
  ListBoxItem,
  ListBoxSection,
  Tab,
  TabList,
  TabPanel,
  Tabs as RACTabs,
  Toolbar as RACToolbar,
} from 'react-aria-components';
import type { Key, ThemeComponents } from '@shapeshift/core';
import { Ripple } from '../lib/ripple';
import { ChevronEndIcon, ChevronStartIcon, CheckIcon } from '../icons';
import { Badged, ArrowOutwardIcon } from '../lib/data-display-parts';
import { pageRange, useScrolled, useTabIndicator } from '../lib/navigation-hooks';

// Material 3 Expressive: Tabs, TabBar, Sidebar, NavBar, Breadcrumbs, Pagination, Toolbar, Steps, Link.
// Styles for this group live in ../styles/navigation.css (token sources cited there).

/* ---------------------------------------------------------------- Tabs */

const Tabs: ThemeComponents['Tabs'] = ({
  tabs,
  selectedKey,
  defaultSelectedKey,
  onSelectionChange,
  variant = 'primary',
  'aria-label': ariaLabel,
}) => {
  const barRef = useRef<HTMLDivElement>(null);
  useTabIndicator(barRef, variant === 'primary' ? 'content' : 'tab');
  // Primary tabs with an icon AND a label are 64dp tall with the icon stacked above the label.
  const stacked = variant === 'primary' && tabs.some((t) => t.icon);
  return (
    <RACTabs
      className={`material-tabs material-tabs--${variant}${stacked ? ' material-tabs--stacked' : ''}`}
      selectedKey={selectedKey}
      defaultSelectedKey={defaultSelectedKey}
      onSelectionChange={(k) => onSelectionChange?.(k as Key)}
    >
      <div className="material-tabs__bar" ref={barRef}>
        <TabList className="material-tabs__list" aria-label={ariaLabel ?? 'Tabs'}>
          {tabs.map((t) => (
            <Tab key={t.id} id={t.id} isDisabled={t.isDisabled} className="material-tab md-stateful">
              <Ripple />
              <span className="material-tab__content">
                {t.icon ? (
                  <Badged badge={t.badge} label="new">
                    <span className="material-tab__icon" aria-hidden>{t.icon}</span>
                  </Badged>
                ) : null}
                {t.icon ? (
                  <span className="material-tab__label">{t.label}</span>
                ) : (
                  <Badged badge={t.badge} label="new">
                    <span className="material-tab__label">{t.label}</span>
                  </Badged>
                )}
              </span>
            </Tab>
          ))}
        </TabList>
        <span className="material-tabs__indicator" aria-hidden />
      </div>
      {tabs.map((t) => (
        <TabPanel key={t.id} id={t.id} className="material-tabs__panel">
          {t.content}
        </TabPanel>
      ))}
    </RACTabs>
  );
};

/* ---------------------------------------------------------------- TabBar */

const TabBar: ThemeComponents['TabBar'] = ({ items, selectedKey, defaultSelectedKey, onSelectionChange, 'aria-label': ariaLabel }) => (
  <RACTabs
    className="material-tabbar"
    selectedKey={selectedKey}
    defaultSelectedKey={defaultSelectedKey}
    onSelectionChange={(k) => onSelectionChange?.(k as Key)}
  >
    <TabList className="material-tabbar__list" aria-label={ariaLabel ?? 'Navigation'}>
      {items.map((it) => (
        <Tab key={it.id} id={it.id} className="material-tabbar__item">
          {({ isSelected }) => (
            <>
              <span className="material-tabbar__pill">
                <span className="material-tabbar__indicator" />
                <Ripple />
                <Badged badge={it.badge} label="new">
                  <span className="material-tabbar__icon" aria-hidden>
                    {isSelected && it.selectedIcon ? it.selectedIcon : it.icon}
                  </span>
                </Badged>
              </span>
              <span className="material-tabbar__label">{it.label}</span>
            </>
          )}
        </Tab>
      ))}
    </TabList>
  </RACTabs>
);

/* --------------------------------------------------------------- Sidebar */

const Sidebar: ThemeComponents['Sidebar'] = ({
  sections,
  selectedKey,
  defaultSelectedKey,
  onSelectionChange,
  header,
  footer,
  isCollapsed,
  'aria-label': ariaLabel,
}) => (
  <div className={`material-sidebar${isCollapsed ? ' material-sidebar--rail' : ''}`}>
    {header && <div className="material-sidebar__header">{header}</div>}
    <ListBox
      className="material-sidebar__list"
      aria-label={ariaLabel ?? 'Navigation'}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={selectedKey !== undefined ? [selectedKey] : undefined}
      defaultSelectedKeys={defaultSelectedKey !== undefined ? [defaultSelectedKey] : undefined}
      onSelectionChange={(keys) => {
        const k = [...keys][0];
        if (k !== undefined) onSelectionChange?.(k as Key);
      }}
    >
      {sections.map((s, i) => (
        <ListBoxSection key={i} className="material-sidebar__section" aria-label={s.title ?? `Section ${i + 1}`}>
          {s.title && !isCollapsed && <Header className="material-sidebar__headline">{s.title}</Header>}
          {s.items.map((it) => (
            <ListBoxItem key={it.id} id={it.id} textValue={it.label} className="material-sidebar__item md-stateful">
              <Ripple />
              {isCollapsed ? (
                <>
                  <span className="material-sidebar__pill">
                    <Badged badge={it.badge}>
                      <span className="material-sidebar__icon" aria-hidden>{it.icon}</span>
                    </Badged>
                  </span>
                  <span className="material-sidebar__label">{it.label}</span>
                </>
              ) : (
                <>
                  {it.icon && <span className="material-sidebar__icon" aria-hidden>{it.icon}</span>}
                  <span className="material-sidebar__label">{it.label}</span>
                  {it.badge !== undefined && <span className="material-sidebar__badge">{it.badge}</span>}
                </>
              )}
            </ListBoxItem>
          ))}
        </ListBoxSection>
      ))}
    </ListBox>
    {footer && <div className="material-sidebar__footer">{footer}</div>}
  </div>
);

/* ---------------------------------------------------------------- NavBar */

const NavBar: ThemeComponents['NavBar'] = ({ title, subtitle, leading, actions, size = 'small', search }) => {
  const ref = useRef<HTMLElement>(null);
  const scrolled = useScrolled(ref);
  const expanded = size !== 'small';
  const titles = (
    <>
      <div className="material-navbar__title" role="heading" aria-level={2}>{title}</div>
      {subtitle && <div className="material-navbar__subtitle">{subtitle}</div>}
    </>
  );
  return (
    <header ref={ref} className={`material-navbar material-navbar--${size}${subtitle ? ' material-navbar--subtitle' : ''}`} data-scrolled={scrolled || undefined}>
      <div className={`material-navbar__row${leading ? ' material-navbar__row--leading' : ''}`}>
        {leading && <div className="material-navbar__leading">{leading}</div>}
        {!expanded && <div className="material-navbar__titles">{titles}</div>}
        {expanded && <div className="material-navbar__spacer" />}
        {actions && <div className="material-navbar__actions">{actions}</div>}
      </div>
      {expanded && <div className="material-navbar__titles material-navbar__titles--expanded">{titles}</div>}
      {search && <div className="material-navbar__search">{search}</div>}
    </header>
  );
};

/* ----------------------------------------------------------- Breadcrumbs */

const Breadcrumbs: ThemeComponents['Breadcrumbs'] = ({ items, onAction }) => (
  <RACBreadcrumbs className="material-breadcrumbs" onAction={(k) => onAction?.(k as Key)}>
    {items.map((it) => (
      <Breadcrumb key={it.id} id={it.id} className="material-breadcrumb">
        <RACLink href={it.href} className="material-breadcrumb__link md-stateful md-focus-ring">{it.label}</RACLink>
        <span className="material-breadcrumb__sep" aria-hidden><ChevronEndIcon size={18} /></span>
      </Breadcrumb>
    ))}
  </RACBreadcrumbs>
);

/* ------------------------------------------------------------ Pagination */

const Pagination: ThemeComponents['Pagination'] = ({ page, totalPages, onPageChange, siblingCount = 1 }) => (
  <nav className="material-pagination" aria-label="Pagination">
    <RACButton className="material-pagination__item material-pagination__item--nav md-stateful" isDisabled={page <= 1} aria-label="Previous page" onPress={() => onPageChange(page - 1)}>
      <Ripple centered />
      <ChevronStartIcon />
    </RACButton>
    {pageRange(page, totalPages, siblingCount).map((n) =>
      n < 0 ? (
        <span key={n} className="material-pagination__gap" aria-hidden>…</span>
      ) : (
        <RACButton
          key={n}
          className="material-pagination__item md-stateful"
          aria-label={`Page ${n}`}
          aria-current={n === page ? 'page' : undefined}
          data-current={n === page || undefined}
          onPress={() => onPageChange(n)}
        >
          <Ripple centered />
          {n}
        </RACButton>
      ),
    )}
    <RACButton className="material-pagination__item material-pagination__item--nav md-stateful" isDisabled={page >= totalPages} aria-label="Next page" onPress={() => onPageChange(page + 1)}>
      <Ripple centered />
      <ChevronEndIcon />
    </RACButton>
  </nav>
);

/* --------------------------------------------------------------- Toolbar */

const Toolbar: ThemeComponents['Toolbar'] = ({ 'aria-label': ariaLabel, children, orientation = 'horizontal' }) => (
  <RACToolbar className={`material-toolbar material-toolbar--${orientation}`} aria-label={ariaLabel} orientation={orientation}>
    {children}
  </RACToolbar>
);

/* ----------------------------------------------------------------- Steps */

const Steps: ThemeComponents['Steps'] = ({ steps, currentKey, onStepPress, orientation = 'horizontal', 'aria-label': ariaLabel }) => {
  const current = Math.max(0, steps.findIndex((s) => s.id === currentKey));
  return (
    <ol className={`material-steps material-steps--${orientation}`} aria-label={ariaLabel ?? 'Progress'}>
      {steps.map((s, i) => {
        const state = i < current ? 'complete' : i === current ? 'current' : 'upcoming';
        const body = (
          <>
            <span className="material-step__marker" aria-hidden>
              {state === 'complete' ? <CheckIcon size={18} /> : i + 1}
            </span>
            <span className="material-step__text">
              <span className="material-step__label">{s.label}</span>
              {s.description && <span className="material-step__description">{s.description}</span>}
            </span>
          </>
        );
        return (
          <li key={s.id} className={`material-step material-step--${state}`} aria-current={state === 'current' ? 'step' : undefined}>
            {onStepPress ? (
              <RACButton className="material-step__button md-stateful" onPress={() => onStepPress(s.id)}>
                <Ripple />
                {body}
              </RACButton>
            ) : (
              <span className="material-step__button">{body}</span>
            )}
            {i < steps.length - 1 && <span className="material-step__connector" aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
};

/* ------------------------------------------------------------------ Link */

const Link: ThemeComponents['Link'] = ({ children, href, onPress, isExternal }) => (
  <RACLink
    className="material-link md-focus-ring"
    href={href}
    onPress={onPress}
    target={isExternal ? '_blank' : undefined}
    rel={isExternal ? 'noopener noreferrer' : undefined}
  >
    {children}
    {isExternal && (
      <>
        <span className="material-link__external"><ArrowOutwardIcon /></span>
        <span className="material-visually-hidden"> (opens in a new tab)</span>
      </>
    )}
  </RACLink>
);

export const navigation: Partial<ThemeComponents> = { Tabs, TabBar, Sidebar, NavBar, Breadcrumbs, Pagination, Toolbar, Steps, Link };
