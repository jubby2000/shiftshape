'use client';
/**
 * Non-modal Sheet (`<Sheet isModal={false}>`): a side panel over the page with no
 * scrim and no focus trap, so the page behind stays usable. Theme-neutral: it is a
 * floating Surface from the active theme with the theme's Heading and close button.
 *
 * Behavior: the trigger toggles it and reports aria-expanded; opening moves focus
 * into the panel; Escape inside the panel closes it and focus returns to the
 * trigger. Slide motion uses --ss-shell-duration / --ss-shell-easing.
 */
import { cloneElement, isValidElement, useCallback, useEffect, useId, useRef, useState, type ReactElement } from 'react';
import type { SheetProps } from './contract';
import { Heading, IconButton, Surface } from './components';
import { Icon } from './theme';

export function SheetPanel({ trigger, title, children, placement = 'end', isOpen, onOpenChange, pushContent }: SheetProps) {
  const [inner, setInner] = useState(false);
  const open = isOpen ?? inner;
  const setOpen = useCallback(
    (v: boolean) => {
      if (isOpen === undefined) setInner(v);
      onOpenChange?.(v);
    },
    [isOpen, onOpenChange],
  );
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  // Keep the panel mounted while it slides out.
  const [shown, setShown] = useState(open);
  useEffect(() => {
    if (open) {
      setShown(true);
      return;
    }
    // Unmount after the slide-out (also when reduced motion makes it instant).
    const t = setTimeout(() => setShown(false), 320);
    return () => clearTimeout(t);
  }, [open]);

  // Runs again once the panel is mounted (shown), so focus can move into it.
  useEffect(() => {
    if (!open || !shown) return;
    if (!panel.current?.contains(document.activeElement)) returnTo.current = document.activeElement as HTMLElement | null;
    const el = panel.current;
    const first = el?.querySelector<HTMLElement>('[autofocus], input, select, textarea, button, [href], [tabindex]:not([tabindex="-1"])');
    (first ?? el)?.focus({ preventScroll: true });
  }, [open, shown]);

  // pushContent: mark the theme root so layout.css pads the page by the panel width.
  const side = placement === 'start' ? 'start' : 'end';
  useEffect(() => {
    if (!pushContent || !open) return;
    const root = panel.current?.closest<HTMLElement>('[data-ss-theme]') ?? null;
    if (!root) return;
    root.setAttribute('data-ss-pushed', side);
    return () => root.removeAttribute('data-ss-pushed');
  }, [pushContent, open, shown, side]);

  const close = () => {
    setOpen(false);
    const back = returnTo.current;
    if (back && document.contains(back)) back.focus({ preventScroll: true });
  };

  const t = isValidElement(trigger)
    ? cloneElement(trigger as ReactElement<Record<string, unknown>>, {
        onPress: () => (open ? close() : setOpen(true)),
        'aria-expanded': open,
        'aria-controls': id,
      })
    : trigger;

  return (
    <>
      {t}
      {shown && (
        <div
          ref={panel}
          id={id}
          role="dialog"
          aria-modal={false}
          aria-label={title ?? 'Panel'}
          tabIndex={-1}
          className="ss-sheet-panel"
          data-placement={side}
          data-push={pushContent || undefined}
          data-state={open ? 'open' : 'closing'}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.stopPropagation();
              close();
            }
          }}
        >
          <Surface variant="floating" padding="none">
            <div className="ss-sheet-panel__inner">
              <div className="ss-sheet-panel__head">
                {title ? (
                  <Heading level={2} size="sm">
                    {title}
                  </Heading>
                ) : (
                  <span />
                )}
                <IconButton icon={<Icon name="close" />} aria-label="Close" size="sm" onPress={close} />
              </div>
              <div className="ss-sheet-panel__body">{children}</div>
            </div>
          </Surface>
        </div>
      )}
    </>
  );
}
