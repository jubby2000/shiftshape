'use client';
import { Button, Switch, TextField, Label, Input, Text, FieldError } from 'react-aria-components';
import { defineTheme } from '@shapeshift/core';

const variants = {
  primary: 'bg-indigo-600 text-white shadow-md hover:shadow-lg',
  secondary: 'bg-indigo-100 text-indigo-900',
  ghost: 'bg-transparent text-indigo-700',
};

export const material = defineTheme({
  id: 'material',
  name: 'Material',
  components: {
    // State layer: a tint that fades in on hover/press, like Material's overlay.
    Button: ({ variant = 'primary', children, ...p }) => (
      <Button
        {...p}
        className={`group relative inline-flex h-10 items-center justify-center overflow-hidden rounded-full px-6 text-sm font-medium tracking-wide outline-none transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 disabled:opacity-40 ${variants[variant]}`}
      >
        {(r) => (
          <>
            <span className="absolute inset-0 bg-current opacity-0 transition-opacity duration-150 group-hover:opacity-[0.08] group-pressed:opacity-[0.16] motion-reduce:transition-none" />
            <span className="relative">{typeof children === 'function' ? children(r) : children}</span>
          </>
        )}
      </Button>
    ),
    // Thumb grows and shows a check when on.
    Switch: ({ children, ...p }) => (
      <Switch {...p} className="group flex items-center gap-3 text-sm text-slate-800 outline-none">
        <span className="relative h-8 w-[52px] rounded-full border-2 border-slate-500 transition-colors duration-200 group-selected:border-indigo-600 group-selected:bg-indigo-600 group-focus-visible:ring-2 group-focus-visible:ring-indigo-400 group-focus-visible:ring-offset-2 motion-reduce:transition-none">
          <span className="absolute left-1 top-1/2 flex h-4 w-4 -translate-y-1/2 items-center justify-center rounded-full bg-slate-500 text-[10px] text-indigo-700 transition-all duration-200 ease-out group-selected:left-[calc(100%-1.75rem)] group-selected:h-6 group-selected:w-6 group-selected:bg-white motion-reduce:transition-none">
            <span className="opacity-0 group-selected:opacity-100">✓</span>
          </span>
        </span>
        {children}
      </Switch>
    ),
    // Filled field with a bottom line that grows on focus.
    TextField: ({ label, description, placeholder, ...p }) => (
      <TextField {...p} className="flex w-full flex-col gap-1">
        <div className="group relative rounded-t-md bg-slate-100 px-4 pb-1.5 pt-2 transition-colors hover:bg-slate-200/70">
          <Label className="block text-xs text-slate-600">{label}</Label>
          <Input placeholder={placeholder} className="w-full bg-transparent text-base text-slate-900 outline-none placeholder:text-slate-400" />
          <span className="absolute inset-x-0 bottom-0 h-px bg-slate-500" />
          <span className="absolute inset-x-0 bottom-0 h-0.5 origin-center scale-x-0 bg-indigo-600 transition-transform duration-200 group-focus-within:scale-x-100 motion-reduce:transition-none" />
        </div>
        {description && <Text slot="description" className="px-4 text-xs text-slate-500">{description}</Text>}
        <FieldError className="px-4 text-xs text-red-600" />
      </TextField>
    ),
  },
});
