'use client';
import { useState } from 'react';
import { ThemeProvider, Button, Switch, TextField, type Theme } from '@shapeshift/core';
import { material } from '@shapeshift/theme-material';
import { glass } from '@shapeshift/theme-glass';
import { brutal } from '@shapeshift/theme-brutal';

const themes: Theme[] = [material, glass, brutal];
const stage: Record<string, string> = {
  material: 'bg-white',
  glass: 'bg-gradient-to-br from-fuchsia-500 via-indigo-500 to-cyan-400',
  brutal: 'bg-[#f4efe6]',
};

export default function Page() {
  const [id, setId] = useState('material');
  const theme = themes.find((t) => t.id === id)!;
  return (
    <main className="min-h-screen font-sans">
      <nav className="flex gap-2 border-b bg-white p-3 text-sm">
        {themes.map((t) => (
          <button key={t.id} onClick={() => setId(t.id)} className={`rounded px-3 py-1 ${t.id === id ? 'bg-black text-white' : 'bg-neutral-100'}`}>
            {t.name}
          </button>
        ))}
      </nav>
      <ThemeProvider theme={theme}>
        <section className={`min-h-[calc(100vh-49px)] p-10 ${stage[id]}`}>
          <div className="mx-auto flex max-w-md flex-col gap-8">
            <div className="flex flex-wrap gap-3">
              <Button>Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
              <Button isDisabled>Disabled</Button>
            </div>
            <Switch defaultSelected>Notifications</Switch>
            <Switch>Dark mode</Switch>
            <TextField label="Email" placeholder="you@example.com" description="We never share it." />
          </div>
        </section>
      </ThemeProvider>
    </main>
  );
}
