'use client';
/**
 * Shared Polaris pieces for the text-input and pickers groups.
 * The control chrome is polaris-react TextField: a 1-input flex row with an absolutely
 * positioned Backdrop (border, radius 8, input surface) behind the contents. Styles in
 * styles/text-input.css (.polaris-tf*).
 */
import type { ReactNode } from 'react';
import { FieldError, Text } from 'react-aria-components';

/** HelpText (bodyMd, text-secondary) under the control. */
export const Help = ({ text }: { text?: string }) =>
  text ? (
    <Text slot="description" className="polaris-description">
      {text}
    </Text>
  ) : null;

/** InlineError. The theme's .polaris-error hides it when empty. */
export const Err = ({ text }: { text?: string }) => <FieldError className="polaris-error">{text}</FieldError>;

/** The Backdrop element: draws border + surface behind the contents. */
export const Backdrop = () => <span className="polaris-tf__backdrop" aria-hidden />;

/** TextField's .Prefix / .Suffix text. */
export const Affix = ({ side, children }: { side: 'prefix' | 'suffix'; children: ReactNode }) => (
  <span className={`polaris-tf__affix polaris-tf__${side}`}>{children}</span>
);

/** Polaris SelectIcon: two stacked chevrons (select / combobox caret). 20px, icon-secondary. */
export const SelectCaret = () => (
  <svg className="polaris-tf__caret" viewBox="0 0 20 20" width="20" height="20" fill="currentColor" aria-hidden>
    <path d="M10.4 6.4a.55.55 0 0 0-.8 0l-2.2 2.3a.55.55 0 0 0 .4.9h4.4a.55.55 0 0 0 .4-.9z" />
    <path d="M9.6 13.6a.55.55 0 0 0 .8 0l2.2-2.3a.55.55 0 0 0-.4-.9H7.8a.55.55 0 0 0-.4.9z" />
  </svg>
);
