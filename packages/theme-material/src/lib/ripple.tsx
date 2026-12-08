'use client';
import { useEffect, useRef } from 'react';

/**
 * RIPPLE + STATE LAYER helper (reuse in every Material group)
 * ===========================================================
 *
 * State layer (pure CSS, tokens.css). Add the class `md-stateful` to any element that
 * RAC gives data attributes to (Button, ToggleButton, ListBoxItem, MenuItem, Tab, Row ...):
 *
 *   <Button className="material-button md-stateful">...</Button>
 *
 * It paints a `::before` overlay in `--md-state-layer-color` (default: currentColor, i.e. the
 * content color) with opacity: hover 8%, focus-visible 10%, pressed 10%, dragged 16%
 * (m3.material.io/foundations/interaction/states). Opacity animates with the effects/fast spring.
 * Needs `position: relative` (the class sets it) and honors `border-radius` of the host.
 * Override the color per state-of-selection with e.g.
 *   .material-foo[data-selected] { --md-state-layer-color: var(--md-sys-color-on-secondary-container); }
 * Disabled elements (`[data-disabled]`) show no layer.
 *
 * Ripple (this file). Drop `<Ripple />` as the FIRST child of the pressable host:
 *
 *   <Button className="material-button md-stateful"><Ripple /> <span>Label</span></Button>
 *
 * The <Ripple/> span fills the host, clips to its border-radius, and listens to pointerdown on
 * its parent element (so it works on any host, RAC or not). On press a circle grows from the
 * pointer position to the farthest corner (450 ms, M3 standard easing, scale .3 -> 1) at 10%
 * opacity in `--md-ripple-color` (default currentColor), then fades over 150 ms on release.
 * Under prefers-reduced-motion the circle just fades in without growing.
 * Pass `centered` for icon-sized hosts (checkbox/switch/radio state circles): ripple grows from the center.
 *
 * Ripple + the host's own `overflow` are independent: the host does not need overflow:hidden,
 * so focus rings are not clipped.
 *
 * shortcut: keyboard activation (Enter/Space) shows only the state layer, no ripple.
 */
export function Ripple({ centered = false }: { centered?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = ref.current;
    const host = root?.parentElement;
    if (!root || !host) return;
    const active = new Set<{ release: () => void }>();

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || host.hasAttribute('data-disabled') || (host as HTMLButtonElement).disabled) return;
      const r = root.getBoundingClientRect();
      const cx = centered ? r.width / 2 : e.clientX - r.left;
      const cy = centered ? r.height / 2 : e.clientY - r.top;
      const radius = Math.hypot(Math.max(cx, r.width - cx), Math.max(cy, r.height - cy));
      const dot = document.createElement('span');
      dot.className = 'md-ripple__dot';
      Object.assign(dot.style, {
        left: `${cx - radius}px`,
        top: `${cy - radius}px`,
        width: `${radius * 2}px`,
        height: `${radius * 2}px`,
      });
      root.appendChild(dot);
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const grow = dot.animate(
        reduce
          ? [{ opacity: 0 }, { opacity: 0.1 }]
          : [{ transform: 'scale(0.3)', opacity: 0.1 }, { transform: 'scale(1)', opacity: 0.1 }],
        { duration: reduce ? 100 : 450, easing: 'cubic-bezier(0.2, 0, 0, 1)', fill: 'forwards' },
      );
      const entry = {
        release: () => {
          active.delete(entry);
          cleanup();
          const finish = () => {
            const out = dot.animate([{ opacity: 0.1 }, { opacity: 0 }], { duration: 150, easing: 'linear', fill: 'forwards' });
            out.onfinish = () => dot.remove();
          };
          // Keep the dot visible for at least the grow phase of a quick tap (min 120 ms).
          if (grow.currentTime != null && Number(grow.currentTime) < 120) setTimeout(finish, 120 - Number(grow.currentTime));
          else finish();
        },
      };
      active.add(entry);
      const up = () => entry.release();
      const cleanup = () => {
        window.removeEventListener('pointerup', up, true);
        window.removeEventListener('pointercancel', up, true);
      };
      window.addEventListener('pointerup', up, true);
      window.addEventListener('pointercancel', up, true);
    };

    host.addEventListener('pointerdown', onDown);
    return () => {
      host.removeEventListener('pointerdown', onDown);
      active.forEach((a) => a.release());
    };
  }, [centered]);

  return <span ref={ref} className="md-ripple" aria-hidden />;
}
