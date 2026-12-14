'use client';
import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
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
import { Icon, useThemeOptions, type Key, type ThemeComponents } from '@shiftshape/core';
import { useGlass } from '../lib/glass';
import { usePlatform } from '../lib/platform';
import { GlassIconFill } from '../icons';
import { Pod } from '../lib/navigation-pod';
import { useLargeTitleCollapse } from '../lib/navigation-collapse';
import { dotWindow, pageRange } from '../lib/navigation-pages';

// Apple: Tabs, TabBar, Sidebar, NavBar, Breadcrumbs, Pagination, Toolbar, Steps, Link.
// Styles for this group live in ../styles/navigation.css (numbers and sources are listed there).

const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(' ');

/** Selected key that works controlled or not, so a sliding indicator can follow it. */
function useSelected(selectedKey: Key | undefined, defaultKey: Key | undefined, fallback: Key | undefined, onChange?: (k: Key) => void) {
  const [inner, setInner] = useState<Key | undefined>(defaultKey ?? fallback);
  const sel = selectedKey ?? inner;
  return [
    sel,
    (k: Key) => {
      setInner(k);
      onChange?.(k);
    },
  ] as const;
}

/** Red count capsule or dot (UITabBarItem badge). `true` is a dot. */
function CountBadge({ badge }: { badge?: number | boolean | string }) {
  const max = 99;
  if (badge === undefined || badge === false || badge === 0) return null;
  if (badge === true) return <span className="glass-nav-badge glass-nav-badge--dot" aria-hidden />;
  const text = typeof badge === 'number' && badge > max ? `${max}+` : String(badge);
  return (
    <span className="glass-nav-badge" aria-label={`${text} new`}>
      {text}
    </span>
  );
}

/* -------------------------------------------------------------------- Tabs */
// iOS has no tab view: a segmented control above the content. macOS: NSTabView, a segmented
// control centered on the top edge of a bordered content box. Both slide one thumb.
const Tabs: ThemeComponents['Tabs'] = ({ tabs, selectedKey, defaultSelectedKey, onSelectionChange, 'aria-label': ariaLabel }) => {
  const [sel, setSel] = useSelected(selectedKey, defaultSelectedKey, tabs.find((t) => !t.isDisabled)?.id, onSelectionChange);
  const idx = Math.max(0, tabs.findIndex((t) => t.id === sel));
  const { glass } = useThemeOptions();
  const g = useGlass({ material: 'thin', radius: 'capsule' });
  const liquid = glass === 'liquid';
  return (
    <RACTabs className="glass-tabs" selectedKey={sel} onSelectionChange={(k) => setSel(k as Key)}>
      <div className="glass-tabs__bar-wrap">
        <div className="glass-seg glass-tabs__bar gl-squircle" style={{ '--n': tabs.length, '--i': idx } as CSSProperties}>
          <span
            aria-hidden
            ref={liquid ? g.ref : undefined}
            className={cx('glass-seg__thumb glass-tabs__thumb gl-squircle', liquid && g.className)}
            style={liquid ? g.style : undefined}
          />
          <TabList aria-label={ariaLabel ?? 'Tabs'} className="glass-tabs__list">
            {tabs.map((t) => (
              <Tab key={t.id} id={t.id} isDisabled={t.isDisabled} className="glass-seg__item glass-tabs__tab">
                {t.icon && <span className="glass-tabs__icon" aria-hidden>{t.icon}</span>}
                <span className="glass-tabs__label">{t.label}</span>
                <CountBadge badge={t.badge} />
              </Tab>
            ))}
          </TabList>
        </div>
      </div>
      {tabs.map((t) => (
        <TabPanel key={t.id} id={t.id} className="glass-tabs__panel">
          {t.content}
        </TabPanel>
      ))}
    </RACTabs>
  );
};

/* ------------------------------------------------------------------ TabBar */
// frosted: UITabBar (iOS 18): 49pt chrome material bar, hairline on top, 10pt labels.
// liquid: iOS 26 floating capsule, the selected item sits in a lighter pill that slides.
const TabBar: ThemeComponents['TabBar'] = ({ items, selectedKey, defaultSelectedKey, onSelectionChange, 'aria-label': ariaLabel }) => {
  const [sel, setSel] = useSelected(selectedKey, defaultSelectedKey, items[0]?.id, onSelectionChange);
  const idx = Math.max(0, items.findIndex((i) => i.id === sel));
  const g = useGlass({ material: 'chrome', radius: 'capsule' });
  return (
    <RACTabs className="glass-tabbar-root" selectedKey={sel} onSelectionChange={(k) => setSel(k as Key)}>
      <div ref={g.ref} className={cx('glass-tabbar', g.className)} style={{ ...g.style, '--n': items.length, '--i': idx } as CSSProperties}>
        <span className="glass-tabbar__pill" aria-hidden />
        <TabList aria-label={ariaLabel ?? 'Tab bar'} className="glass-tabbar__list">
          {items.map((it) => (
            <Tab key={it.id} id={it.id} className="glass-tabbar__item">
              {({ isSelected }) => (
                <>
                  <span className="glass-tabbar__icon" aria-hidden>
                    {/* iOS tab bars draw filled glyphs (house.fill, gearshape.fill, ...) */}
                    <GlassIconFill value>{isSelected && it.selectedIcon ? it.selectedIcon : it.icon}</GlassIconFill>
                    <CountBadge badge={it.badge} />
                  </span>
                  <span className="glass-tabbar__label">{it.label}</span>
                </>
              )}
            </Tab>
          ))}
        </TabList>
      </div>
    </RACTabs>
  );
};

/* ----------------------------------------------------------------- Sidebar */
// macOS: source list on the vibrant sidebar material (a floating glass panel in liquid).
// iOS: inset grouped list. isCollapsed: icons only.
const Sidebar: ThemeComponents['Sidebar'] = ({
  sections,
  selectedKey,
  defaultSelectedKey,
  onSelectionChange,
  header,
  footer,
  isCollapsed,
  'aria-label': ariaLabel,
}) => {
  const [sel, setSel] = useSelected(selectedKey, defaultSelectedKey, undefined, onSelectionChange);
  const { glass } = useThemeOptions();
  const mac = usePlatform() === 'macos';
  const g = useGlass({ material: 'regular', radius: 20 });
  const panel = mac && glass === 'liquid';
  return (
    <div
      ref={panel ? g.ref : undefined}
      className={cx('glass-sidebar', isCollapsed && 'glass-sidebar--collapsed', panel && g.className)}
      style={panel ? g.style : undefined}
    >
      {header && <div className="glass-sidebar__header">{header}</div>}
      <ListBox
        aria-label={ariaLabel ?? 'Sidebar'}
        className="glass-sidebar__list"
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={sel === undefined ? [] : [sel]}
        onSelectionChange={(keys) => {
          const k = [...keys][0];
          if (k !== undefined) setSel(k as Key);
        }}
      >
        {sections.map((s, si) => (
          <ListBoxSection key={si} className="glass-sidebar__section" aria-label={s.title ? undefined : `Section ${si + 1}`}>
            {s.title && <Header className="glass-sidebar__heading">{s.title}</Header>}
            {s.items.map((it) => (
              <ListBoxItem key={it.id} id={it.id} textValue={it.label} className="glass-sidebar__item">
                {it.icon && <span className="glass-sidebar__icon" aria-hidden>{it.icon}</span>}
                <span className="glass-sidebar__label">{it.label}</span>
                {it.badge !== undefined && (
                  <span className={cx('glass-sidebar__badge', typeof it.badge === 'string' && 'glass-sidebar__badge--text')}>{it.badge}</span>
                )}
              </ListBoxItem>
            ))}
          </ListBoxSection>
        ))}
      </ListBox>
      {footer && <div className="glass-sidebar__footer">{footer}</div>}
    </div>
  );
};

/* ------------------------------------------------------------------ NavBar */
// One DOM, laid out by CSS grid areas that depend on platform and size:
//   iOS  small: [lead | inline title | actions]; medium/large: bar row, then the big title row.
//   macOS: unified toolbar [lead | title + subtitle | spacer | actions | search]; large adds a title row.
// iOS medium/large: the bar sticks to the top of its scroller, the big title scrolls away and the
// 17pt inline title fades into the bar (lib/navigation-collapse.ts drives it; CSS does the drawing).
const NavBar: ThemeComponents['NavBar'] = ({ title, subtitle, leading, actions, size = 'small', search }) => {
  const ref = useRef<HTMLElement>(null);
  const big = size !== 'small';
  const ios = usePlatform() === 'ios';
  useLargeTitleCollapse(ref, big && ios);
  return (
    <header ref={ref} className={cx('glass-navbar', `glass-navbar--${size}`, search ? 'glass-navbar--search' : undefined)}>
      <div className="glass-navbar__bar" aria-hidden />
      {leading && <Pod className="glass-navbar__lead">{leading}</Pod>}
      {big && (
        <span className="glass-navbar__inline" aria-hidden>
          {title}
        </span>
      )}
      <div className="glass-navbar__titles">
        <h1 className="glass-navbar__title">{title}</h1>
        {subtitle && <p className="glass-navbar__subtitle">{subtitle}</p>}
      </div>
      {actions && <Pod className="glass-navbar__actions">{actions}</Pod>}
      {search && <div className="glass-navbar__search">{search}</div>}
    </header>
  );
};

/* ------------------------------------------------------------- Breadcrumbs */
// macOS Finder path bar: a folder glyph and a label per crumb, chevrons between, the last crumb is current.
const Breadcrumbs: ThemeComponents['Breadcrumbs'] = ({ items, onAction }) => (
  <RACBreadcrumbs className="glass-crumbs" onAction={onAction ? (k) => onAction(k as Key) : undefined}>
    {items.map((it) => (
      <Breadcrumb key={it.id} id={it.id} className="glass-crumb">
        {({ isCurrent }) => (
          <>
            <RACLink href={it.href} className="glass-crumb__link">
              {!isCurrent && (
                <span className="glass-crumb__icon" aria-hidden>
                  <Icon name="folder" />
                </span>
              )}
              <span>{it.label}</span>
            </RACLink>
            {!isCurrent && (
              <span className="glass-crumb__sep" aria-hidden>
                <Icon name="chevronEnd" />
              </span>
            )}
          </>
        )}
      </Breadcrumb>
    ))}
  </RACBreadcrumbs>
);

/* -------------------------------------------------------------- Pagination */
// iOS: UIPageControl dots. macOS: push-button style numbered buttons. Both are rendered and
// CSS shows one, so there is no hydration flash.
const Pagination: ThemeComponents['Pagination'] = ({ page, totalPages, onPageChange, siblingCount = 1 }) => {
  const total = Math.max(1, totalPages);
  const go = (p: number) => onPageChange(Math.min(Math.max(1, p), total));
  return (
    <nav aria-label="Pagination" className="glass-pg">
      <div className="glass-pg__dots">
        {dotWindow(page, total).map((d) => (
          <RACButton
            key={d.page}
            className="glass-pg__dot"
            aria-label={`Page ${d.page}`}
            aria-current={d.page === page ? 'page' : undefined}
            data-current={d.page === page ? '' : undefined}
            style={{ '--s': d.scale } as CSSProperties}
            onPress={() => go(d.page)}
          />
        ))}
      </div>
      <div className="glass-pg__buttons">
        <RACButton className="glass-pg__btn glass-pg__btn--step" aria-label="Previous page" isDisabled={page <= 1} onPress={() => go(page - 1)}>
          <Icon name="chevronStart" />
        </RACButton>
        {pageRange(page, total, siblingCount).map((p, i) =>
          p === 'gap' ? (
            <span key={`g${i}`} className="glass-pg__gap" aria-hidden>
              …
            </span>
          ) : (
            <RACButton
              key={p}
              className="glass-pg__btn"
              aria-label={`Page ${p}`}
              aria-current={p === page ? 'page' : undefined}
              data-current={p === page ? '' : undefined}
              onPress={() => go(p)}
            >
              {p}
            </RACButton>
          ),
        )}
        <RACButton className="glass-pg__btn glass-pg__btn--step" aria-label="Next page" isDisabled={page >= total} onPress={() => go(page + 1)}>
          <Icon name="chevronEnd" />
        </RACButton>
      </div>
    </nav>
  );
};

/* ----------------------------------------------------------------- Toolbar */
// macOS: borderless items with a rounded gray hover. iOS (and liquid): a glass capsule.
const Toolbar: ThemeComponents['Toolbar'] = ({ 'aria-label': ariaLabel, children, orientation = 'horizontal' }) => {
  const { glass } = useThemeOptions();
  const ios = usePlatform() === 'ios';
  const g = useGlass({ material: 'regular', radius: 'capsule' });
  const pod = glass === 'liquid' || ios;
  return (
    <RACToolbar
      ref={pod ? g.ref : undefined}
      aria-label={ariaLabel}
      orientation={orientation}
      className={cx('glass-toolbar', pod && g.className)}
      style={pod ? g.style : undefined}
    >
      {children}
    </RACToolbar>
  );
};

/* ------------------------------------------------------------------- Steps */
const Steps: ThemeComponents['Steps'] = ({ steps, currentKey, onStepPress, orientation = 'horizontal', 'aria-label': ariaLabel }) => {
  const cur = Math.max(0, steps.findIndex((s) => s.id === currentKey));
  return (
    <nav aria-label={ariaLabel ?? 'Progress'}>
      <ol className={cx('glass-steps', `glass-steps--${orientation}`)}>
        {steps.map((s, i) => {
          const state = i < cur ? 'done' : i === cur ? 'current' : 'todo';
          const inner: ReactNode = (
            <>
              <span className="glass-steps__marker" aria-hidden>
                {state === 'done' ? <Icon name="check" /> : i + 1}
              </span>
              <span className="glass-steps__text">
                <span className="glass-steps__label">{s.label}</span>
                {s.description && <span className="glass-steps__desc">{s.description}</span>}
              </span>
            </>
          );
          return (
            <li key={s.id} className="glass-steps__item" data-state={state} aria-current={state === 'current' ? 'step' : undefined}>
              {onStepPress ? (
                <RACButton className="glass-steps__body" onPress={() => onStepPress(s.id)}>
                  {inner}
                </RACButton>
              ) : (
                <span className="glass-steps__body">{inner}</span>
              )}
              {i < steps.length - 1 && <span className="glass-steps__line" aria-hidden />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

/* -------------------------------------------------------------------- Link */
const Link: ThemeComponents['Link'] = ({ children, href, onPress, isExternal }) => (
  <RACLink
    className="glass-link"
    href={href}
    onPress={onPress}
    target={isExternal ? '_blank' : undefined}
    rel={isExternal ? 'noopener noreferrer' : undefined}
  >
    {children}
  </RACLink>
);

export const navigation: Partial<ThemeComponents> = { Tabs, TabBar, Sidebar, NavBar, Breadcrumbs, Pagination, Toolbar, Steps, Link };
