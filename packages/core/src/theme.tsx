'use client';
import { createContext, useContext, type ComponentType, type ReactNode } from 'react';
import type { ButtonProps, SwitchProps, TextFieldProps } from 'react-aria-components';

/** Props each component accepts. Themes implement these; apps pass them. */
export type ButtonOwnProps = Omit<ButtonProps, 'className' | 'style'> & {
  variant?: 'primary' | 'secondary' | 'ghost';
};
export type SwitchOwnProps = Omit<SwitchProps, 'className' | 'style' | 'children'> & { children?: ReactNode };
export type TextFieldOwnProps = Omit<TextFieldProps, 'className' | 'style' | 'children'> & {
  label: string;
  description?: string;
  placeholder?: string;
};

/** Every component a theme must provide. Add a key here to add a component everywhere. */
export interface ThemeComponents {
  Button: ComponentType<ButtonOwnProps>;
  Switch: ComponentType<SwitchOwnProps>;
  TextField: ComponentType<TextFieldOwnProps>;
}

export interface Theme {
  /** Unique id, also used as the data-theme attribute. */
  id: string;
  name: string;
  components: ThemeComponents;
}

export function defineTheme(theme: Theme): Theme {
  return theme;
}

const ThemeContext = createContext<Theme | null>(null);

export function ThemeProvider({ theme, children }: { theme: Theme; children: ReactNode }) {
  return (
    <ThemeContext.Provider value={theme}>
      <div data-theme={theme.id} className="contents">
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export function useTheme(): Theme {
  const t = useContext(ThemeContext);
  if (!t) throw new Error('Wrap your app in <ThemeProvider theme={...}>.');
  return t;
}
