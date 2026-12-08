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
import { icons } from '../icons';
import { BadgeMark } from '../lib/data-display-parts';
import { pageRange, useTabIndicator } from '../lib/navigation-hooks';

// Fluent 2: Tabs, TabBar, Sidebar, NavBar, Breadcrumbs, Pagination, Toolbar, Steps, Link. Styles in ../styles/navigation.css.
const ChevronStart = icons.chevronStart!;
const ChevronEnd = icons.chevronEnd!;
const Check = icons.check!;

/* ---------------------------------------------------------------- Tabs */

/** Fluent TabList (transparent appearance, medium) with the animated brand indicator. `variant` has no
 *  Fluent meaning (one TabList style), so it is ignored. */
const Tabs: ThemeComponents['Tabs'] = ({ tabs, selectedKey, defaultSelectedKey, onSelectionChange, 'aria-label': ariaLabel }) => {
  const barRef = useRef<HTMLDivElement>(null);
  useTabIndicator(barRef);
  return (
    <RACTabs
      className="fluent-tabs"
      selectedKey={selectedKey}
      defaultSelectedKey={defaultSelectedKey}
      onSelectionChange={(k) => onSelectionChange?.(k as Key)}
    >
      <div className="fluent-tabs__bar" ref={barRef}>
        <TabList className="fluent-tablist" aria-label={ariaLabel ?? 'Tabs'}>
          {tabs.map((t) => (
            <Tab key={t.id} id={t.id} isDisabled={t.isDisabled} className="fluent-tab">
              {t.icon && (
                <span className="fluent-tab__icon fluent-icon" aria-hidden>
                  {t.icon}
                </span>
              )}
              <span className="fluent-tab__content" data-text={t.label}>
                {t.label}
              </span>
              {t.badge !== undefined && t.badge !== false && <BadgeMark tone="accent" size="small">{t.badge === true ? undefined : t.badge}</BadgeMark>}
            </Tab>
          ))}
        </TabList>
        <span className="fluent-tabs__indicator" aria-hidden />
      </div>
      {tabs.map((t) => (
        <TabPanel key={t.id} id={t.id} className="fluent-tabs__panel">
          {t.content}
        </TabPanel>
      ))}
    </RACTabs>
  );
};

/* ---------------------------------------------------------------- TabBar */

/** Fluent mobile tab bar (Teams mobile): icon over a caption2 label, selected = brand. */
const TabBar: ThemeComponents['TabBar'] = ({ items, selectedKey, defaultSelectedKey, onSelectionChange, 'aria-label': ariaLabel }) => (
  <RACTabs
    className="fluent-tabbar"
    selectedKey={selectedKey}
    defaultSelectedKey={defaultSelectedKey}
    onSelectionChange={(k) => onSelectionChange?.(k as Key)}
  >
    <TabList className="fluent-tabbar__list" aria-label={ariaLabel ?? 'Navigation'}>
      {items.map((it) => (
        <Tab key={it.id} id={it.id} className="fluent-tabbar__item">
          {({ isSelected }) => (
            <>
              <span className="fluent-tabbar__icon fluent-icon" aria-hidden>
                {isSelected && it.selectedIcon ? it.selectedIcon : it.icon}
                {it.badge !== undefined && it.badge !== false && (
                  <span className="fluent-tabbar__badge">
                    <BadgeMark tone="critical" size="small">{it.badge === true ? undefined : it.badge}</BadgeMark>
                  </span>
                )}
              </span>
              <span className="fluent-tabbar__label">{it.label}</span>
            </>
          )}
        </Tab>
      ))}
    </TabList>
  </RACTabs>
);

/* --------------------------------------------------------------- Sidebar */

/** Fluent NavDrawer: NavItems with the selected indicator pill, NavSectionHeaders. */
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
  <div className={`fluent-sidebar${isCollapsed ? ' fluent-sidebar--collapsed' : ''}`}>
    {header && <div className="fluent-sidebar__header">{header}</div>}
    <ListBox
      className="fluent-sidebar__list"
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
        <ListBoxSection key={i} className="fluent-sidebar__section" aria-label={s.title ?? `Section ${i + 1}`}>
          {s.title && !isCollapsed && <Header className="fluent-sidebar__headline">{s.title}</Header>}
          {s.items.map((it) => (
            <ListBoxItem key={it.id} id={it.id} textValue={it.label} aria-label={it.label} className="fluent-navitem">
              {it.icon && (
                <span className="fluent-navitem__icon fluent-icon" aria-hidden>
                  {it.icon}
                </span>
              )}
              {!isCollapsed && <span className="fluent-navitem__label">{it.label}</span>}
              {!isCollapsed && it.badge !== undefined && <span className="fluent-navitem__badge">{it.badge}</span>}
            </ListBoxItem>
          ))}
        </ListBoxSection>
      ))}
    </ListBox>
    {footer && <div className="fluent-sidebar__footer">{footer}</div>}
  </div>
);

/* ---------------------------------------------------------------- NavBar */

/** Microsoft 365 app header (Teams / Outlook style): a 48px brand bar with the title, a centered search
 *  and trailing actions. `medium` stacks a subtitle, `large` adds a page-title row under the bar. */
const NavBar: ThemeComponents['NavBar'] = ({ title, subtitle, leading, actions, size = 'small', search }) => (
  <header className={`fluent-navbar fluent-navbar--${size}`}>
    <div className="fluent-navbar__row">
      {leading && <div className="fluent-navbar__leading">{leading}</div>}
      {size !== 'large' && (
        <div className="fluent-navbar__titles">
          <div className="fluent-navbar__title" role="heading" aria-level={2}>{title}</div>
          {subtitle && <div className="fluent-navbar__subtitle">{subtitle}</div>}
        </div>
      )}
      {size === 'large' && <div className="fluent-navbar__spacer" />}
      {search && size !== 'large' && <div className="fluent-navbar__search">{search}</div>}
      {actions && <div className="fluent-navbar__actions">{actions}</div>}
    </div>
    {size === 'large' && (
      <div className="fluent-navbar__large">
        <div className="fluent-navbar__title fluent-navbar__title--large" role="heading" aria-level={2}>{title}</div>
        {subtitle && <div className="fluent-navbar__subtitle">{subtitle}</div>}
      </div>
    )}
    {search && size === 'large' && <div className="fluent-navbar__search fluent-navbar__search--below">{search}</div>}
  </header>
);

/* ----------------------------------------------------------- Breadcrumbs */

const Breadcrumbs: ThemeComponents['Breadcrumbs'] = ({ items, onAction }) => (
  <RACBreadcrumbs className="fluent-breadcrumbs" onAction={(k) => onAction?.(k as Key)}>
    {items.map((it) => (
      <Breadcrumb key={it.id} id={it.id} className="fluent-breadcrumb">
        <RACLink href={it.href} className="fluent-breadcrumb__link">{it.label}</RACLink>
        <span className="fluent-breadcrumb__divider fluent-icon" aria-hidden>
          <ChevronEnd size={16} />
        </span>
      </Breadcrumb>
    ))}
  </RACBreadcrumbs>
);

/* ------------------------------------------------------------ Pagination */

/** Fluent has no Pagination. Built from v9 subtle ToggleButtons (32px, medium radius) with the same
 *  tinted selected state the TabList circular appearance uses. */
const Pagination: ThemeComponents['Pagination'] = ({ page, totalPages, onPageChange, siblingCount = 1 }) => (
  <nav className="fluent-pagination" aria-label="Pagination">
    <RACButton className="fluent-page fluent-page--nav" isDisabled={page <= 1} aria-label="Previous page" onPress={() => onPageChange(page - 1)}>
      <ChevronStart />
    </RACButton>
    {pageRange(page, totalPages, siblingCount).map((n) =>
      n < 0 ? (
        <span key={n} className="fluent-pagination__gap" aria-hidden>…</span>
      ) : (
        <RACButton
          key={n}
          className="fluent-page"
          aria-label={`Page ${n}`}
          aria-current={n === page ? 'page' : undefined}
          data-current={n === page || undefined}
          onPress={() => onPageChange(n)}
        >
          {n}
        </RACButton>
      ),
    )}
    <RACButton className="fluent-page fluent-page--nav" isDisabled={page >= totalPages} aria-label="Next page" onPress={() => onPageChange(page + 1)}>
      <ChevronEnd />
    </RACButton>
  </nav>
);

/* --------------------------------------------------------------- Toolbar */

const Toolbar: ThemeComponents['Toolbar'] = ({ 'aria-label': ariaLabel, children, orientation = 'horizontal' }) => (
  <RACToolbar className="fluent-toolbar" data-orientation={orientation} aria-label={ariaLabel} orientation={orientation}>
    {children}
  </RACToolbar>
);

/* ----------------------------------------------------------------- Steps */

const Steps: ThemeComponents['Steps'] = ({ steps, currentKey, onStepPress, orientation = 'horizontal', 'aria-label': ariaLabel }) => {
  const current = Math.max(0, steps.findIndex((s) => s.id === currentKey));
  return (
    <ol className="fluent-steps" data-orientation={orientation} aria-label={ariaLabel ?? 'Progress'}>
      {steps.map((s, i) => {
        const state = i < current ? 'complete' : i === current ? 'current' : 'upcoming';
        const body = (
          <>
            <span className="fluent-step__marker" aria-hidden>
              {state === 'complete' ? <Check size={16} /> : i + 1}
            </span>
            <span className="fluent-step__text">
              <span className="fluent-step__label">{s.label}</span>
              {s.description && <span className="fluent-step__description">{s.description}</span>}
            </span>
          </>
        );
        return (
          <li key={s.id} className="fluent-step" data-state={state} aria-current={state === 'current' ? 'step' : undefined}>
            {onStepPress ? (
              <RACButton className="fluent-step__button" onPress={() => onStepPress(s.id)}>
                {body}
              </RACButton>
            ) : (
              <span className="fluent-step__button">{body}</span>
            )}
            {i < steps.length - 1 && <span className="fluent-step__connector" aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
};

/* ------------------------------------------------------------------ Link */

const Link: ThemeComponents['Link'] = ({ children, href, onPress, isExternal }) => (
  <RACLink
    className="fluent-link"
    href={href}
    onPress={onPress}
    target={isExternal ? '_blank' : undefined}
    rel={isExternal ? 'noopener noreferrer' : undefined}
  >
    {children}
    {isExternal && <span className="fluent-visually-hidden"> (opens in a new tab)</span>}
  </RACLink>
);

export const navigation: Partial<ThemeComponents> = { Tabs, TabBar, Sidebar, NavBar, Breadcrumbs, Pagination, Toolbar, Steps, Link };
