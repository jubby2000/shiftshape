import type { ReactNode } from 'react';

/**
 * Backdrops for judging translucent materials. Glass only reads as glass
 * over busy, colorful content, so these are deliberately loud.
 */
export type WallpaperId = 'none' | 'sonoma' | 'sunset' | 'content';

interface Wallpaper {
  name: string;
  css: (scheme: string) => string;
  /** Optional busy foreground content painted under the demos. */
  content?: ReactNode;
}

export const wallpapers: Record<WallpaperId, Wallpaper> = {
  none: { name: 'Theme', css: () => '' },
  sonoma: {
    name: 'Hills',
    css: (s) =>
      s === 'dark'
        ? 'radial-gradient(120% 80% at 10% 110%, #1d3b2a 0%, transparent 60%), radial-gradient(90% 70% at 90% 100%, #0f2a3d 0%, transparent 60%), radial-gradient(80% 60% at 60% 0%, #3a1f4d 0%, transparent 70%), #0b0f17'
        : 'radial-gradient(120% 80% at 10% 110%, #5fbf7a 0%, transparent 60%), radial-gradient(90% 70% at 90% 100%, #2f8fd8 0%, transparent 60%), radial-gradient(80% 60% at 60% 0%, #f7b267 0%, transparent 70%), #cfe7f5',
  },
  sunset: {
    name: 'Sunset',
    css: () =>
      'conic-gradient(from 210deg at 30% 60%, #ff5f6d, #ffc371, #47c9ff, #8f5cff, #ff5f6d)',
  },
  content: {
    name: 'Busy',
    css: (s) => (s === 'dark' ? '#111' : '#fafafa'),
    content: (
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="grid grid-cols-6 gap-3 p-6 opacity-90">
          {Array.from({ length: 48 }, (_, i) => (
            <div
              key={i}
              className="aspect-[4/3] rounded-lg"
              style={{ background: `hsl(${(i * 47) % 360} 75% ${i % 3 ? 55 : 35}%)` }}
            />
          ))}
        </div>
      </div>
    ),
  },
};
