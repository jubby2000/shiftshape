'use client';
import { Button, Switch, TextField, Label, Input, Text, FieldError } from 'react-aria-components';
import { defineTheme } from '@shapeshift/core';

const variants = {
  primary: 'bg-white/30 text-white',
  secondary: 'bg-white/15 text-white/90',
  ghost: 'bg-transparent text-white/80 hover:bg-white/10',
};

export const glass = defineTheme({
  id: 'glass',
  name: 'Glass',
  components: {
    // Frosted pill with a top highlight and a soft spring on press.
    Button: ({ variant = 'primary', children, ...p }) => (
      <Button
        {...p}
        className={`relative inline-flex h-11 items-center justify-center rounded-2xl px-6 text-[15px] font-medium outline-none backdrop-blur-xl transition-transform duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] pressed:scale-95 focus-visible:ring-2 focus-visible:ring-white/70 disabled:opacity-40 motion-reduce:transition-none ${variants[variant]} shadow-[0_8px_30px_rgb(0_0_0/0.15),inset_0_1px_0_rgb(255_255_255/0.5)] ring-1 ring-white/30`}
      >
        {(r) => (
          <>
            <span aria-hidden className="pointer-events-none absolute inset-x-3 top-0.5 h-1/2 rounded-full bg-gradient-to-b from-white/40 to-transparent" />
            <span className="relative">{typeof children === 'function' ? children(r) : children}</span>
          </>
        )}
      </Button>
    ),
    // Glass track, round pearl thumb that stretches while pressed.
    Switch: ({ children, ...p }) => (
      <Switch {...p} className="group flex items-center gap-3 text-[15px] text-white outline-none">
        <span className="relative h-8 w-14 rounded-full bg-black/20 shadow-inner ring-1 ring-white/20 backdrop-blur-md transition-colors duration-300 group-selected:bg-emerald-400/80 group-focus-visible:ring-2 group-focus-visible:ring-white/80 motion-reduce:transition-none">
          <span className="absolute left-0.5 top-0.5 h-7 w-7 rounded-full bg-white shadow-[0_2px_8px_rgb(0_0_0/0.3)] transition-all duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] group-pressed:w-9 group-selected:left-[calc(100%-1.875rem)] group-selected:group-pressed:left-[calc(100%-2.375rem)] motion-reduce:transition-none" />
        </span>
        {children}
      </Switch>
    ),
    // Inset frosted well, label sits above in small caps.
    TextField: ({ label, description, placeholder, ...p }) => (
      <TextField {...p} className="flex w-full flex-col gap-1.5">
        <Label className="px-1 text-[11px] font-semibold uppercase tracking-widest text-white/70">{label}</Label>
        <Input placeholder={placeholder} className="h-11 rounded-2xl bg-black/15 px-4 text-white shadow-inner ring-1 ring-white/20 backdrop-blur-md outline-none transition-shadow placeholder:text-white/40 focus:ring-2 focus:ring-white/70 motion-reduce:transition-none" />
        {description && <Text slot="description" className="px-1 text-xs text-white/60">{description}</Text>}
        <FieldError className="px-1 text-xs text-rose-200" />
      </TextField>
    ),
  },
});
