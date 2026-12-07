'use client';
import { useTheme, type ButtonOwnProps, type SwitchOwnProps, type TextFieldOwnProps } from './theme';

// Public components. They hold no styling: they hand off to the active theme.
export function Button(props: ButtonOwnProps) {
  const C = useTheme().components.Button;
  return <C {...props} />;
}
export function Switch(props: SwitchOwnProps) {
  const C = useTheme().components.Switch;
  return <C {...props} />;
}
export function TextField(props: TextFieldOwnProps) {
  const C = useTheme().components.TextField;
  return <C {...props} />;
}
