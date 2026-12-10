'use client';
import { Button as RButton, Link as RLink } from 'react-aria-components';
import { Icon, useAppShell, type ThemeComponents } from '@shiftshape/core';
import { navigation } from './navigation';

// Geist: Masthead (Vercel dashboard header), Footer. Styles in ../styles/app-shell.css.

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
      {logo && <span className="geist-masthead__logo">{logo}</span>}
      {title && <span className="geist-masthead__title">{title}</span>}
    </>
  );
  return (
    <header className="geist-masthead" aria-label={ariaLabel}>
      <div className="geist-masthead__bar">
        {showMenu && (
          // Same markup and classes as the theme's IconButton (ghost, md), plus aria-expanded.
          <RButton
            className="geist-button geist-button--square geist-button--ghost geist-button--md geist-masthead__menu"
            aria-label="Menu"
            aria-expanded={shell ? shell.sidebarOpen : undefined}
            onPress={() => shell?.toggleSidebar()}
          >
            <span className="geist-button__icon">
              <Icon name="menu" />
            </span>
          </RButton>
        )}
        {(logo || title) &&
          (onTitlePress ? (
            <RLink className="geist-masthead__brand" onPress={onTitlePress}>
              {brand}
            </RLink>
          ) : (
            <span className="geist-masthead__brand">{brand}</span>
          ))}
        {nav && nav.length > 0 && (
          <nav className="geist-masthead__nav" aria-label={`${ariaLabel} navigation`}>
            <ul>
              {nav.map((n) => (
                <li key={n.id}>
                  <RLink
                    className="geist-masthead__link"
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
        {search && <div className="geist-masthead__search">{search}</div>}
        {actions && <div className="geist-masthead__actions">{actions}</div>}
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
      <footer className="geist-footer geist-footer--compact">
        {children && <div className="geist-footer__note">{children}</div>}
        {legal && <span className="geist-footer__legal">{legal}</span>}
        {links && links.length > 0 && <FooterLinks links={links} className="geist-footer__links" />}
      </footer>
    );
  }
  return (
    <footer className="geist-footer geist-footer--full">
      <div className="geist-footer__top">
        {(logo || children) && (
          <div className="geist-footer__brand">
            {logo && <span className="geist-footer__logo">{logo}</span>}
            {children && <div className="geist-footer__note">{children}</div>}
          </div>
        )}
        {sections && sections.length > 0 && (
          <div className="geist-footer__columns">
            {sections.map((s) => (
              <nav key={s.title} className="geist-footer__column" aria-label={s.title}>
                <h2 className="geist-footer__heading">{s.title}</h2>
                <FooterLinks links={s.links} className="geist-footer__list" />
              </nav>
            ))}
          </div>
        )}
      </div>
      {(legal || (links && links.length > 0)) && (
        <div className="geist-footer__bottom">
          {legal && <span className="geist-footer__legal">{legal}</span>}
          {links && links.length > 0 && <FooterLinks links={links} className="geist-footer__links" />}
        </div>
      )}
    </footer>
  );
};

export const appShell: Partial<ThemeComponents> = { Masthead, Footer };
