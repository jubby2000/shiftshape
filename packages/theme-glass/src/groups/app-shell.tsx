'use client';
import { Button as RACButton, Link as RACLink } from 'react-aria-components';
import { Icon, useAppShell, type ThemeComponents } from '@shapeshift/core';
import { navigation } from './navigation';
import { Pod } from '../lib/navigation-pod';

// Apple: Masthead (macOS unified toolbar / iOS navigation bar), Footer.
// Styles in ../styles/app-shell.css. The bar is the NavBar's: chrome material + hairline, or
// floating glass pods in liquid mode. Platform differences are CSS (same DOM, no hydration flash).

const Link = navigation.Link!;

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
      {logo && <span className="glass-masthead__logo">{logo}</span>}
      {title && <span className="glass-masthead__title">{title}</span>}
    </>
  );
  return (
    <header className="glass-masthead" aria-label={ariaLabel}>
      <div className="glass-masthead__bar" aria-hidden />
      <div className="glass-masthead__row">
        {showMenu && (
          <Pod className="glass-masthead__menu">
            {/* Same markup and classes as the theme's IconButton (ghost, md), plus aria-expanded. */}
            <RACButton
              className="glass-icon-button gl-squircle glass-icon-button--ghost glass-icon-button--md"
              aria-label="Menu"
              aria-expanded={shell ? shell.sidebarOpen : undefined}
              onPress={() => shell?.toggleSidebar()}
            >
              <span className="glass-icon-button__icon" aria-hidden>
                <Icon name="menu" />
              </span>
            </RACButton>
          </Pod>
        )}
        {(logo || title) &&
          (onTitlePress ? (
            <RACLink className="glass-masthead__brand" onPress={onTitlePress}>
              {brand}
            </RACLink>
          ) : (
            <span className="glass-masthead__brand">{brand}</span>
          ))}
        {nav && nav.length > 0 && (
          <nav className="glass-masthead__nav" aria-label={`${ariaLabel} navigation`}>
            <ul>
              {nav.map((n) => (
                <li key={n.id}>
                  <RACLink
                    className="glass-masthead__link"
                    href={n.href}
                    aria-current={n.id === currentNavKey ? 'page' : undefined}
                    onPress={() => onNavigate?.(n.id)}
                  >
                    {n.label}
                  </RACLink>
                </li>
              ))}
            </ul>
          </nav>
        )}
        {search && <div className="glass-masthead__search">{search}</div>}
        {actions && <Pod className="glass-masthead__actions">{actions}</Pod>}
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
      <footer className="glass-footer glass-footer--compact">
        {children && <div className="glass-footer__note">{children}</div>}
        {legal && <span className="glass-footer__legal">{legal}</span>}
        {links && links.length > 0 && <FooterLinks links={links} className="glass-footer__links" />}
      </footer>
    );
  }
  return (
    <footer className="glass-footer glass-footer--full">
      <div className="glass-footer__top">
        {(logo || children) && (
          <div className="glass-footer__brand">
            {logo && <span className="glass-footer__logo">{logo}</span>}
            {children && <div className="glass-footer__note">{children}</div>}
          </div>
        )}
        {sections && sections.length > 0 && (
          <div className="glass-footer__columns">
            {sections.map((s) => (
              <nav key={s.title} className="glass-footer__column" aria-label={s.title}>
                <h2 className="glass-footer__heading">{s.title}</h2>
                <FooterLinks links={s.links} className="glass-footer__list" />
              </nav>
            ))}
          </div>
        )}
      </div>
      {(legal || (links && links.length > 0)) && (
        <div className="glass-footer__bottom">
          {legal && <span className="glass-footer__legal">{legal}</span>}
          {links && links.length > 0 && <FooterLinks links={links} className="glass-footer__links" />}
        </div>
      )}
    </footer>
  );
};

export const appShell: Partial<ThemeComponents> = { Masthead, Footer };
