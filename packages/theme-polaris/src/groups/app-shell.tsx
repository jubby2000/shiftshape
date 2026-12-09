'use client';
import { Button as RButton, Link as RLink } from 'react-aria-components';
import { useAppShell, type FooterProps, type Key, type MastheadProps, type ThemeComponents } from '@shapeshift/core';
import { icons } from '../icons';

// Polaris: Masthead = Shopify admin TopBar (polaris-react Frame/TopBar), Footer = admin page footer
// (FooterHelp row) and a link-column footer for the full variant. Styles in ../styles/app-shell.css.
const MenuIcon = icons.menu!;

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
      {logo && <span className="polaris-masthead__logo">{logo}</span>}
      {title && <span className="polaris-masthead__title">{title}</span>}
    </>
  );
  return (
    <header className="polaris-masthead" aria-label={ariaLabel}>
      {showMenu && (
        // TopBar's NavigationMenuButton: the theme's tertiary (ghost) icon button, on the dark bar
        <RButton
          className="polaris-button polaris-button--icon polaris-button--ghost polaris-button--md polaris-masthead__menu"
          aria-label="Menu"
          aria-expanded={shell?.sidebarOpen ?? false}
          onPress={() => shell?.toggleSidebar()}
        >
          <span className="polaris-button__icon">
            <MenuIcon size={20} />
          </span>
        </RButton>
      )}
      {(logo || title) &&
        (onTitlePress ? (
          <RButton className="polaris-masthead__brand" onPress={onTitlePress}>
            {brand}
          </RButton>
        ) : (
          <div className="polaris-masthead__brand">{brand}</div>
        ))}
      {nav && nav.length > 0 && (
        <nav className="polaris-masthead__nav" aria-label={`${ariaLabel} navigation`}>
          {nav.map((n) => (
            <RLink
              key={n.id}
              className="polaris-masthead__item"
              href={n.href}
              aria-current={n.id === currentNavKey ? 'page' : undefined}
              onPress={() => onNavigate?.(n.id as Key)}
            >
              {n.label}
            </RLink>
          ))}
        </nav>
      )}
      {search && <div className="polaris-masthead__search">{search}</div>}
      {actions && <div className="polaris-masthead__actions">{actions}</div>}
    </header>
  );
}

type FooterLink = NonNullable<FooterProps['links']>[number];
const FLink = ({ link }: { link: FooterLink }) => (
  <RLink className="polaris-footer__link" href={link.href} onPress={link.onPress}>
    {link.label}
  </RLink>
);

function Footer({ children, sections, links, legal, logo, variant = 'compact' }: FooterProps) {
  const bottom = (legal || (links && links.length > 0)) && (
    <div className="polaris-footer__bottom">
      {legal && <span className="polaris-footer__legal">{legal}</span>}
      {links && links.length > 0 && (
        <ul className="polaris-footer__links">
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
      <footer className="polaris-footer polaris-footer--compact">
        {children && <div className="polaris-footer__free">{children}</div>}
        {bottom}
      </footer>
    );
  }
  return (
    <footer className="polaris-footer polaris-footer--full">
      <div className="polaris-footer__top">
        {(logo || children) && (
          <div className="polaris-footer__brand">
            {logo && <div className="polaris-footer__logo">{logo}</div>}
            {children && <div className="polaris-footer__free">{children}</div>}
          </div>
        )}
        {sections && sections.length > 0 && (
          <div className="polaris-footer__sections">
            {sections.map((s, i) => (
              <nav key={i} className="polaris-footer__section" aria-label={s.title}>
                <div className="polaris-footer__heading" role="heading" aria-level={3}>
                  {s.title}
                </div>
                <ul className="polaris-footer__list">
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
      </div>
      {bottom}
    </footer>
  );
}

export const appShell: Partial<ThemeComponents> = { Masthead, Footer };
