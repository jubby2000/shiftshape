'use client';
import { Button as RButton, Link as RLink } from 'react-aria-components';
import { useAppShell, type FooterProps, type Key, type MastheadProps, type ThemeComponents } from '@shapeshift/core';
import { icons } from '../icons';

// Carbon: Masthead (UI Shell Header, g100 in both schemes), Footer (Carbon for IBM.com footer pattern).
// Styles in ../styles/app-shell.css.
const MenuIcon = icons.menu!;

/**
 * UI Shell Header anatomy: [menu 48x48] [name: "IBM" prefix-less product name] [header nav, divider
 * before it] ... [global actions, 48x48 each]. The menu toggle is Carbon's HeaderMenuButton
 * (cds--header__menu-trigger): a square 48px button with a 20px icon.
 */
function Masthead({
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
}: MastheadProps) {
  const shell = useAppShell();
  const showMenu = menuButton === 'always' || (menuButton === 'auto' && shell?.mode === 'drawer' && shell.hasSidebar);
  const brand = (
    <>
      {logo && <span className="carbon-masthead__logo">{logo}</span>}
      {title && <span className="carbon-masthead__title">{title}</span>}
    </>
  );
  return (
    <header className="carbon-masthead" aria-label={ariaLabel}>
      <div className="carbon-masthead__bar">
        {showMenu && (
          <RButton
            className="carbon-masthead__action carbon-masthead__menu"
            aria-label="Menu"
            aria-expanded={shell?.sidebarOpen ?? false}
            data-active={shell?.sidebarOpen || undefined}
            onPress={() => shell?.toggleSidebar()}
          >
            <MenuIcon size={20} />
          </RButton>
        )}
        {(logo || title) &&
          (onTitlePress ? (
            <RButton className="carbon-masthead__name" onPress={onTitlePress}>
              {brand}
            </RButton>
          ) : (
            <div className="carbon-masthead__name">{brand}</div>
          ))}
        {nav && nav.length > 0 && (
          <nav className="carbon-masthead__nav" aria-label={`${ariaLabel} navigation`}>
            <ul className="carbon-masthead__menubar">
              {nav.map((n) => (
                <li key={n.id}>
                  <RLink
                    className="carbon-masthead__item"
                    href={n.href}
                    aria-current={n.id === currentNavKey ? 'page' : undefined}
                    onPress={() => onNavigate?.(n.id as Key)}
                  >
                    {n.label}
                  </RLink>
                </li>
              ))}
            </ul>
          </nav>
        )}
        {search && <div className="carbon-masthead__search">{search}</div>}
        {actions && <div className="carbon-masthead__actions">{actions}</div>}
      </div>
    </header>
  );
}

type FooterLink = NonNullable<FooterProps['links']>[number];
const FLink = ({ link }: { link: FooterLink }) => (
  <RLink className="carbon-footer__link" href={link.href} onPress={link.onPress}>
    {link.label}
  </RLink>
);

function Footer({ children, sections, links, legal, logo, variant = 'compact' }: FooterProps) {
  const bottom = (legal || (links && links.length > 0)) && (
    <div className="carbon-footer__legal-row">
      {legal && <span className="carbon-footer__legal">{legal}</span>}
      {links && links.length > 0 && (
        <ul className="carbon-footer__links">
          {links.map((l, i) => (
            <li key={i}>
              <FLink link={l} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
  if (variant === 'compact') {
    return (
      <footer className="carbon-footer carbon-footer--compact">
        {children && <div className="carbon-footer__free">{children}</div>}
        {bottom}
      </footer>
    );
  }
  return (
    <footer className="carbon-footer carbon-footer--full">
      {(logo || children) && (
        <div className="carbon-footer__brand">
          {logo && <div className="carbon-footer__logo">{logo}</div>}
          {children && <div className="carbon-footer__free">{children}</div>}
        </div>
      )}
      {sections && sections.length > 0 && (
        <div className="carbon-footer__sections">
          {sections.map((s, i) => (
            <nav key={i} className="carbon-footer__section" aria-label={s.title}>
              <div className="carbon-footer__heading" role="heading" aria-level={3}>
                {s.title}
              </div>
              <ul className="carbon-footer__list">
                {s.links.map((l, j) => (
                  <li key={j}>
                    <FLink link={l} />
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      )}
      {bottom}
    </footer>
  );
}

export const appShell: Partial<ThemeComponents> = { Masthead, Footer };
