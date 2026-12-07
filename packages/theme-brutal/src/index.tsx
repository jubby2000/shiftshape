'use client';
import { Button, Switch, TextField, Label, Input, Text, FieldError } from 'react-aria-components';
import { defineTheme } from '@shapeshift/core';

const variants = {
  primary: 'bg-yellow-300 text-black',
  secondary: 'bg-white text-black',
  ghost: 'bg-transparent text-black shadow-none border-dashed',
};

export const brutal = defineTheme({
  id: 'brutal',
  name: 'Brutal',
  components: {
    // Hard offset shadow; the block drops into it on press. No easing.
    Button: ({ variant = 'primary', children, ...p }) => (
      <Button
        {...p}
        className={`inline-flex h-11 items-center justify-center border-2 border-black px-5 font-mono text-sm font-bold uppercase shadow-[4px_4px_0_0_#000] outline-none transition-none hover:-translate-x-px hover:-translate-y-px hover:shadow-[5px_5px_0_0_#000] pressed:translate-x-1 pressed:translate-y-1 pressed:shadow-none focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-40 ${variants[variant]}`}
      >
        {children}
      </Button>
    ),
    // Square box with a hard ON/OFF word. The block snaps, no slide.
    Switch: ({ children, ...p }) => (
      <Switch {...p} className="group flex items-center gap-3 font-mono text-sm font-bold uppercase text-black outline-none">
        <span className="flex h-9 w-24 items-center border-2 border-black bg-white text-xs shadow-[3px_3px_0_0_#000] group-selected:flex-row-reverse group-selected:bg-lime-400 group-focus-visible:outline-4 group-focus-visible:outline-offset-2 group-focus-visible:outline-blue-600">
          <span className="h-full w-8 shrink-0 bg-black" />
          <span className="flex-1 text-center">
            <span className="group-selected:hidden">OFF</span>
            <span className="hidden group-selected:inline">ON</span>
          </span>
        </span>
        {children}
      </Switch>
    ),
    // Label is a tab stuck to the top-left of a thick box.
    TextField: ({ label, description, placeholder, ...p }) => (
      <TextField {...p} className="flex w-full flex-col font-mono">
        <Label className="w-fit border-2 border-b-0 border-black bg-black px-2 py-0.5 text-xs font-bold uppercase text-white">{label}</Label>
        <Input placeholder={placeholder} className="h-11 border-2 border-black bg-white px-3 text-black shadow-[4px_4px_0_0_#000] outline-none placeholder:text-neutral-400 focus:bg-yellow-100" />
        {description && <Text slot="description" className="mt-2 text-xs text-neutral-700">{description}</Text>}
        <FieldError className="mt-2 text-xs font-bold text-red-600" />
      </TextField>
    ),
  },
});
