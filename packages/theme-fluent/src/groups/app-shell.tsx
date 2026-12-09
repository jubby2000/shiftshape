'use client';
import { Button as RACButton, Link as RACLink } from 'react-aria-components';
import { useAppShell, type Key, type ThemeComponents } from '@shapeshift/core';
import { icons } from '../icons';

// Fluent 2 / Microsoft 365 app header (brand bar, 48px) and a Fluent footer. Styles in ../styles/app-shell.css.
const MenuIcon = icons.menu!;

/** Masthead: M365 app header. The menu button is the same subtle icon button the NavBar uses. */
const Masthead: ThemeComponents['Masthead'] = ({
  title,
  logo,
  onTitlePress,
  nav,
  currentNavKey,
  onNavigate,
  search,
  actions,
  menuButton = 'auto',
  'aria-label': ariaLabel = 'Main',
}) => {
  const shell = useAppShell();
  const showMenu = menuButton === 'always' || (menuButton === 'auto' && shell?.mode === 'drawer' && shell.hasSidebar);
  const brand = (
    <>
      {logo && <span className="fluent-masthead__logo">{logo}</span>}
      {title && <span className="fluent-masthead__title">{title}</span>}
    </>
  );
  return (
    <header className="fluent-masthead" aria-label={ariaLabel}>
      <div className="fluent-masthead__row">
        {showMenu && (
          <RACButton
            className="fluent-button fluent-masthead__menu"
            data-appearance="subtle"
            data-tone="accent"
            data-size="md"
            data-icononly=""
            data-icon=""
            aria-label="Menu"
            aria-expanded={shell?.sidebarOpen ?? false}
            onPress={() => shell?.toggleSidebar()}
          >
            <span className="fluent-button__icon fluent-icon">
              <MenuIcon size={20} />
            </span>
          </RACButton>
        )}
        {(logo || title) &&
          (onTitlePress ? (
            <RACButton className="fluent-masthead__brand" onPress={onTitlePress}>
              {brand}
            </RACButton>
          ) : (
            <div className="fluent-masthead__brand">{brand}</div>
          ))}
        {nav && nav.length > 0 && (
          <nav className="fluent-masthead__nav" aria-label={`${ariaLabel} navigation`}>
            {nav.map((n) => (
              <RACLink
                key={n.id}
                className="fluent-masthead__link"
                href={n.href}
                data-current={n.id === currentNavKey || undefined}
                aria-current={n.id === currentNavKey ? 'page' : undefined}
                onPress={() => onNavigate?.(n.id as Key)}
              >
                {n.label}
              </RACLink>
            ))}
          </nav>
        )}
        {search && <div className="fluent-masthead__search">{search}</div>}
        {actions && <div className="fluent-masthead__actions">{actions}</div>}
      </div>
    </header>
  );
};

type FooterLink = { label: string; href?: string; onPress?: () => void };
const FooterLinkEl = ({ link }: { link: FooterLink }) => (
  <RACLink className="fluent-footer__link" href={link.href} onPress={link.onPress}>
    {link.label}
  </RACLink>
);

const Footer: ThemeComponents['Footer'] = ({ children, sections, links, legal, logo, variant = 'compact' }) => {
  const bottom = (legal || (links && links.length > 0)) && (
    <div className="fluent-footer__bottom">
      {legal && <span className="fluent-footer__legal">{legal}</span>}
      {links && links.length > 0 && (
        <ul className="fluent-footer__links">
          {links.map((l, i) => (
            <li key={i}>
              <FooterLinkEl link={l} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
  if (variant === 'compact') {
    return (
      <footer className="fluent-footer" data-variant="compact">
        {children && <div className="fluent-footer__free">{children}</div>}
        {bottom}
      </footer>
    );
  }
  return (
    <footer className="fluent-footer" data-variant="full">
      <div className="fluent-footer__top">
        {(logo || children) && (
          <div className="fluent-footer__brand">
            {logo && <div className="fluent-footer__logo">{logo}</div>}
            {children && <div className="fluent-footer__free">{children}</div>}
          </div>
        )}
        {sections && sections.length > 0 && (
          <div className="fluent-footer__sections">
            {sections.map((s, i) => (
              <nav key={i} className="fluent-footer__section" aria-label={s.title}>
                <div className="fluent-footer__heading" role="heading" aria-level={3}>{s.title}</div>
                <ul className="fluent-footer__list">
                  {s.links.map((l, j) => (
                    <li key={j}>
                      <FooterLinkEl link={l} />
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        )}
      </div>
      {bottom}
    </footer>
  );
};

export const appShell: Partial<ThemeComponents> = { Masthead, Footer };
