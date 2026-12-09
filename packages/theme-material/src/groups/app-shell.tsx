'use client';
import { Button as RACButton, Link as RACLink } from 'react-aria-components';
import { useAppShell, type ThemeComponents } from '@shapeshift/core';
import { navigation } from './navigation';
import { MenuIcon } from '../icons';
import { Ripple } from '../lib/ripple';

// Material 3 Expressive: Masthead (small top app bar), Footer. Styles in ../styles/app-shell.css.

const Link = navigation.Link!;

const Masthead: ThemeComponents['Masthead'] = ({
  title,
  logo,
  onTitlePress,
  nav,
  currentNavKey,
  onNavigate,
  search,
  actions: trailing,
  menuButton = 'auto',
  'aria-label': ariaLabel = 'Main',
}) => {
  const shell = useAppShell();
  const showMenu = menuButton === 'always' || (menuButton === 'auto' && shell?.mode === 'drawer' && shell.hasSidebar);
  const brand = (
    <>
      {logo && <span className="material-masthead__logo">{logo}</span>}
      {title && <span className="material-masthead__title">{title}</span>}
    </>
  );
  return (
    <header className="material-masthead" aria-label={ariaLabel}>
      <div className="material-masthead__bar">
        {showMenu && (
          <span className="material-masthead__menu">
            {/* Same markup and classes as the theme's IconButton (ghost, size md), plus aria-expanded. */}
            <RACButton
              className="material-icon-button md-stateful material-icon-button--ghost material-icon-button--s"
              aria-label="Menu"
              aria-expanded={shell ? shell.sidebarOpen : undefined}
              onPress={() => shell?.toggleSidebar()}
            >
              <Ripple />
              <span className="material-icon-button__icon" aria-hidden><MenuIcon /></span>
            </RACButton>
          </span>
        )}
        {(logo || title) &&
          (onTitlePress ? (
            <RACLink className="material-masthead__brand md-stateful md-focus-ring" onPress={onTitlePress}>
              <Ripple />
              {brand}
            </RACLink>
          ) : (
            <span className="material-masthead__brand">{brand}</span>
          ))}
        {nav && nav.length > 0 && (
          <nav className="material-masthead__nav" aria-label={`${ariaLabel} navigation`}>
            <ul>
              {nav.map((n) => (
                <li key={n.id}>
                  <RACLink
                    className="material-masthead__link md-stateful md-focus-ring"
                    href={n.href}
                    aria-current={n.id === currentNavKey ? 'page' : undefined}
                    onPress={() => onNavigate?.(n.id)}
                  >
                    <Ripple />
                    <span>{n.label}</span>
                  </RACLink>
                </li>
              ))}
            </ul>
          </nav>
        )}
        {search && <div className="material-masthead__search">{search}</div>}
        {trailing && <div className="material-masthead__actions">{trailing}</div>}
      </div>
    </header>
  );
};

type FooterLink = { label: string; href?: string; onPress?: () => void };

const FooterLinks = ({ links, className }: { links: FooterLink[]; className: string }) => (
  <ul className={className}>
    {links.map((l, i) => (
      <li key={i}>
        <Link href={l.href} onPress={l.onPress}>
          {l.label}
        </Link>
      </li>
    ))}
  </ul>
);

const Footer: ThemeComponents['Footer'] = ({ children, sections, links, legal, logo, variant = 'compact' }) => {
  if (variant === 'compact') {
    return (
      <footer className="material-footer material-footer--compact">
        {children && <div className="material-footer__note">{children}</div>}
        {legal && <span className="material-footer__legal">{legal}</span>}
        {links && links.length > 0 && <FooterLinks links={links} className="material-footer__links" />}
      </footer>
    );
  }
  return (
    <footer className="material-footer material-footer--full">
      <div className="material-footer__top">
        {(logo || children) && (
          <div className="material-footer__brand">
            {logo && <span className="material-footer__logo">{logo}</span>}
            {children && <div className="material-footer__note">{children}</div>}
          </div>
        )}
        {sections && sections.length > 0 && (
          <div className="material-footer__columns">
            {sections.map((s) => (
              <nav key={s.title} className="material-footer__column" aria-label={s.title}>
                <h2 className="material-footer__heading">{s.title}</h2>
                <FooterLinks links={s.links} className="material-footer__list" />
              </nav>
            ))}
          </div>
        )}
      </div>
      {(legal || (links && links.length > 0)) && (
        <div className="material-footer__bottom">
          {legal && <span className="material-footer__legal">{legal}</span>}
          {links && links.length > 0 && <FooterLinks links={links} className="material-footer__links" />}
        </div>
      )}
    </footer>
  );
};

export const appShell: Partial<ThemeComponents> = { Masthead, Footer };
