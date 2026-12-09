'use client';
import { Button as RButton, Link as RLink } from 'react-aria-components';
import { useAppShell, type FooterProps, type Key, type MastheadProps, type ThemeComponents } from '@shapeshift/core';
import { icons } from '../icons';

// Linear: Masthead = the app's top header row (44px, panel colour, hairline) with the view-tab
// chips Linear uses for top-level views; Footer = linear.app's footer (columns, muted 13px).
// Styles in ../styles/app-shell.css.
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
      {logo && <span className="ln-masthead__logo">{logo}</span>}
      {title && <span className="ln-masthead__title">{title}</span>}
    </>
  );
  return (
    <header className="ln-masthead" aria-label={ariaLabel}>
      {showMenu && (
        <RButton
          className="ln-focusable ln-button ln-button--icon ln-button--ghost ln-button--accent ln-button--md ln-masthead__menu"
          aria-label="Menu"
          aria-expanded={shell?.sidebarOpen ?? false}
          onPress={() => shell?.toggleSidebar()}
        >
          <span className="ln-button__icon">
            <MenuIcon size={16} />
          </span>
        </RButton>
      )}
      {(logo || title) &&
        (onTitlePress ? (
          <RButton className="ln-focusable ln-masthead__brand" onPress={onTitlePress}>
            {brand}
          </RButton>
        ) : (
          <div className="ln-masthead__brand">{brand}</div>
        ))}
      {nav && nav.length > 0 && (
        <nav className="ln-masthead__nav" aria-label={`${ariaLabel} navigation`}>
          {nav.map((n) => (
            <RLink
              key={n.id}
              className="ln-focusable ln-masthead__item"
              href={n.href}
              aria-current={n.id === currentNavKey ? 'page' : undefined}
              onPress={() => onNavigate?.(n.id as Key)}
            >
              {n.label}
            </RLink>
          ))}
        </nav>
      )}
      {search && <div className="ln-masthead__search">{search}</div>}
      {actions && <div className="ln-masthead__actions">{actions}</div>}
    </header>
  );
}

type FooterLink = NonNullable<FooterProps['links']>[number];
const FLink = ({ link }: { link: FooterLink }) => (
  <RLink className="ln-focusable ln-footer__link" href={link.href} onPress={link.onPress}>
    {link.label}
  </RLink>
);

function Footer({ children, sections, links, legal, logo, variant = 'compact' }: FooterProps) {
  const bottom = (legal || (links && links.length > 0)) && (
    <div className="ln-footer__bottom">
      {legal && <span className="ln-footer__legal">{legal}</span>}
      {links && links.length > 0 && (
        <ul className="ln-footer__links">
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
      <footer className="ln-footer ln-footer--compact">
        {children && <div className="ln-footer__free">{children}</div>}
        {bottom}
      </footer>
    );
  }
  return (
    <footer className="ln-footer ln-footer--full">
      <div className="ln-footer__top">
        {(logo || children) && (
          <div className="ln-footer__brand">
            {logo && <div className="ln-footer__logo">{logo}</div>}
            {children && <div className="ln-footer__free">{children}</div>}
          </div>
        )}
        {sections && sections.length > 0 && (
          <div className="ln-footer__sections">
            {sections.map((s, i) => (
              <nav key={i} className="ln-footer__section" aria-label={s.title}>
                <div className="ln-footer__heading" role="heading" aria-level={3}>
                  {s.title}
                </div>
                <ul className="ln-footer__list">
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
