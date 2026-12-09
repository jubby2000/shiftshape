'use client';
import { Button as RButton, Link as RLink } from 'react-aria-components';
import { Icon, useAppShell, type ThemeComponents } from '@shapeshift/core';
import { navigation } from './navigation';

// Brutal: Masthead (slab bar), Footer. Styles in ../styles/app-shell.css.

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
      {logo && <span className="brutal-masthead__logo">{logo}</span>}
      {title && <span className="brutal-masthead__title">{title}</span>}
    </>
  );
  return (
    <header className="brutal-masthead" aria-label={ariaLabel}>
      <div className="brutal-masthead__bar">
        {showMenu && (
          // Same markup and classes as the theme's IconButton (outline, md), plus aria-expanded.
          <RButton
            className="brutal-button brutal-button--icon brutal-button--outline brutal-button--accent brutal-button--md brutal-masthead__menu"
            aria-label="Menu"
            aria-expanded={shell ? shell.sidebarOpen : undefined}
            onPress={() => shell?.toggleSidebar()}
          >
            <span className="brutal-button__icon">
              <Icon name="menu" />
            </span>
          </RButton>
        )}
        {(logo || title) &&
          (onTitlePress ? (
            <RLink className="brutal-masthead__brand" onPress={onTitlePress}>
              {brand}
            </RLink>
          ) : (
            <span className="brutal-masthead__brand">{brand}</span>
          ))}
        {nav && nav.length > 0 && (
          <nav className="brutal-masthead__nav" aria-label={`${ariaLabel} navigation`}>
            <ul>
              {nav.map((n) => (
                <li key={n.id}>
                  <RLink
                    className="brutal-masthead__link"
                    href={n.href}
                    aria-current={n.id === currentNavKey ? 'page' : undefined}
                    onPress={() => onNavigate?.(n.id)}
                  >
                    {n.label}
                  </RLink>
                </li>
              ))}
            </ul>
          </nav>
        )}
        {search && <div className="brutal-masthead__search">{search}</div>}
        {actions && <div className="brutal-masthead__actions">{actions}</div>}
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
      <footer className="brutal-footer brutal-footer--compact">
        {children && <div className="brutal-footer__note">{children}</div>}
        {legal && <span className="brutal-footer__legal">{legal}</span>}
        {links && links.length > 0 && <FooterLinks links={links} className="brutal-footer__links" />}
      </footer>
    );
  }
  return (
    <footer className="brutal-footer brutal-footer--full">
      <div className="brutal-footer__top">
        {(logo || children) && (
          <div className="brutal-footer__brand">
            {logo && <span className="brutal-footer__logo">{logo}</span>}
            {children && <div className="brutal-footer__note">{children}</div>}
          </div>
        )}
        {sections && sections.length > 0 && (
          <div className="brutal-footer__columns">
            {sections.map((s) => (
              <nav key={s.title} className="brutal-footer__column" aria-label={s.title}>
                <h2 className="brutal-footer__heading">{s.title}</h2>
                <FooterLinks links={s.links} className="brutal-footer__list" />
              </nav>
            ))}
          </div>
        )}
      </div>
      {(legal || (links && links.length > 0)) && (
        <div className="brutal-footer__bottom">
          {legal && <span className="brutal-footer__legal">{legal}</span>}
          {links && links.length > 0 && <FooterLinks links={links} className="brutal-footer__links" />}
        </div>
      )}
    </footer>
  );
};

export const appShell: Partial<ThemeComponents> = { Masthead, Footer };
