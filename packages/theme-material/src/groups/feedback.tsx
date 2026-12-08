'use client';
import type { CSSProperties, ReactNode } from 'react';
import {
  Button as RACButton,
  Label,
  Meter as RACMeter,
  ProgressBar as RACProgressBar,
  Text,
  UNSTABLE_Toast as RACToast,
  UNSTABLE_ToastContent as ToastContent,
  UNSTABLE_ToastRegion as RACToastRegion,
} from 'react-aria-components';
import { toastQueue, useThemeContext, type ThemeComponents, type Tone } from '@shapeshift/core';
import { Ripple } from '../lib/ripple';
import { spring } from '../lib/spring';
import { LoadingIndicator } from '../lib/loading-indicator';
import { arcPath, waveMask, wavyArcPath } from '../lib/feedback-wave';
import { CloseButton, TextButton } from '../lib/overlays-parts';
import { CloseIcon, ErrorIcon, InfoIcon, SuccessIcon, WarningIcon } from '../icons';

// Material 3 Expressive: ToastRegion, Alert, ProgressBar, ProgressCircle, Meter, Skeleton, EmptyState.
// Styles for this group live in ../styles/feedback.css (values and sources are cited there).

const TONE_ICON: Record<Tone, ReactNode> = {
  neutral: null,
  accent: <InfoIcon size={24} />,
  positive: <SuccessIcon size={24} />,
  warning: <WarningIcon size={24} />,
  critical: <ErrorIcon size={24} />,
};

/* ------------------------------------------------------------ ToastRegion */

// Enter/exit/reflow of toasts run as a View Transition (core's toastQueue.wrapUpdate). The pseudo-elements live
// on the document, outside the themed root, so the spring easing is inlined here instead of read from the tokens.
const TOAST_SPRING = spring(380, 0.8);
const TOAST_VT_CSS = `
::view-transition-group(.md-toast) { animation-duration: ${TOAST_SPRING.duration}; animation-timing-function: ${TOAST_SPRING.easing}; }
::view-transition-new(.md-toast):only-child { animation: md-toast-in ${TOAST_SPRING.duration} ${TOAST_SPRING.easing} both; }
::view-transition-old(.md-toast):only-child { animation: md-toast-out 150ms linear both; }
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(.md-toast) { animation-duration: 1ms; }
  ::view-transition-new(.md-toast):only-child { animation: md-toast-fade 100ms linear both; }
}`;

const ToastRegion: ThemeComponents['ToastRegion'] = ({ placement = 'bottom' }) => (
  <>
    <style>{TOAST_VT_CSS}</style>
    <RACToastRegion queue={toastQueue} className={`material-toast-region material-toast-region--${placement.replace(' ', '-')}`}>
      {({ toast }) => {
        const { title, description, tone = 'neutral', action } = toast.content;
        const tonal = tone !== 'neutral';
        return (
          <RACToast
            toast={toast}
            className={`material-snackbar material-snackbar--${tone}${description ? ' material-snackbar--two-line' : ''}`}
            style={
              {
                viewTransitionName: `md-toast-${String(toast.key).replace(/[^\w-]/g, '')}`,
                viewTransitionClass: 'md-toast',
              } as CSSProperties
            }
          >
            {tonal && <span className="material-snackbar__icon" aria-hidden>{TONE_ICON[tone]}</span>}
            <ToastContent className="material-snackbar__content">
              <Text slot="title" className="material-snackbar__title">{title}</Text>
              {description && <Text slot="description" className="material-snackbar__description">{description}</Text>}
            </ToastContent>
            {action && (
              <RACButton
                className="material-snackbar__action md-stateful"
                onPress={() => {
                  action.onPress();
                  toastQueue.close(toast.key);
                }}
              >
                <Ripple />
                {action.label}
              </RACButton>
            )}
            {/* M3: a dismiss icon is for snackbars that do not time out. */}
            {toast.timeout == null && (
              <RACButton slot="close" className="material-snackbar__close md-stateful" aria-label="Dismiss">
                <Ripple centered />
                <CloseIcon size={24} />
              </RACButton>
            )}
          </RACToast>
        );
      }}
    </RACToastRegion>
  </>
);

/* ------------------------------------------------------------------ Alert */

const Alert: ThemeComponents['Alert'] = ({ tone = 'neutral', title, children, action, onDismiss }) => (
  <div
    className={`material-alert material-alert--${tone}`}
    role={tone === 'critical' || tone === 'warning' ? 'alert' : 'status'}
  >
    <span className="material-alert__icon" aria-hidden>{tone === 'neutral' ? <InfoIcon size={24} /> : TONE_ICON[tone]}</span>
    <div className="material-alert__content">
      <div className="material-alert__title">{title}</div>
      {children && <div className="material-alert__text">{children}</div>}
      {action && (
        <div className="material-alert__actions">
          <TextButton onPress={action.onPress}>{action.label}</TextButton>
        </div>
      )}
    </div>
    {onDismiss && <CloseButton onPress={onDismiss} label="Dismiss" />}
  </div>
);

/* ------------------------------------------------------------ ProgressBar */

// Wave tiles: determinate 40dp wavelength, indeterminate 20dp (LinearProgressIndicatorTokens).
const WAVE_DETERMINATE = waveMask(40, 3, 4);
const WAVE_INDETERMINATE = waveMask(20, 3, 4);

const ProgressBar: ThemeComponents['ProgressBar'] = ({ label, value, showValue, 'aria-label': ariaLabel }) => (
  <RACProgressBar
    className="material-progress"
    value={value}
    isIndeterminate={value == null}
    aria-label={label ? undefined : (ariaLabel ?? 'Progress')}
    style={{ '--md-wave-mask': value == null ? WAVE_INDETERMINATE : WAVE_DETERMINATE, '--md-wave-w': value == null ? '20px' : '40px' } as CSSProperties}
  >
    {({ percentage, valueText, isIndeterminate }) => (
      <>
        {(label || (showValue && !isIndeterminate)) && (
          <div className="material-progress__header">
            {label && <Label className="material-progress__label">{label}</Label>}
            {showValue && !isIndeterminate && <span className="material-progress__value">{valueText}</span>}
          </div>
        )}
        <div className="material-progress__bar" style={{ '--md-p': `${percentage ?? 0}%`, '--md-gap': percentage ? '4px' : '0px' } as CSSProperties}>
          {isIndeterminate ? (
            <>
              <span className="material-progress__track" />
              <span className="material-progress__active material-progress__active--a" />
              <span className="material-progress__active material-progress__active--b" />
            </>
          ) : (
            <>
              <span className="material-progress__track" />
              <span className="material-progress__active" />
              <span className="material-progress__stop" />
            </>
          )}
        </div>
      </>
    )}
  </RACProgressBar>
);

/* ---------------------------------------------------------- ProgressCircle */

// Contract size -> circular indicator: sm 24 / stroke 3, md 40 (CircularProgressIndicatorTokens.Size),
// lg 48 (LargeSize). Expressive determinate md and lg are wavy; indeterminate lg is the morphing LoadingIndicator.
const CIRCLE = { sm: { size: 24, stroke: 3 }, md: { size: 40, stroke: 4 }, lg: { size: 48, stroke: 4 } } as const;
const TWO_PI = Math.PI * 2;

const ProgressCircle: ThemeComponents['ProgressCircle'] = ({ value, size = 'md', 'aria-label': ariaLabel = 'Loading' }) => {
  const { options } = useThemeContext();
  const { size: S, stroke } = CIRCLE[size];
  const wavy = options.expressiveness === 'expressive' && size !== 'sm';
  const indeterminate = value == null;
  const amp = wavy ? 1.6 : 0;
  const r = (S - stroke) / 2 - amp;
  const c = S / 2;
  const p = Math.min(1, Math.max(0, (value ?? 0) / 100));
  const gap = (4 + stroke) / r; // radians: M3 TrackActiveSpace 4dp between the visible (capped) ends
  const start = -Math.PI / 2;
  const waves = Math.max(3, Math.round((TWO_PI * r) / 15)); // wavelength 15dp

  let active = '';
  let track = '';
  if (!indeterminate) {
    const full = p >= 0.995;
    const sweep = full ? TWO_PI : Math.max(p * TWO_PI - gap, 0.001);
    if (p > 0) active = wavy ? wavyArcPath(c, c, r, amp, waves, start, start + sweep) : arcPath(c, c, r, start, start + sweep);
    if (!full) {
      const t0 = p > 0 ? start + p * TWO_PI + gap : start;
      const t1 = p > 0 ? start + TWO_PI - gap : start + TWO_PI;
      track = arcPath(c, c, r, t0, Math.max(t1, t0 + 0.001));
    }
  }

  return (
    <RACProgressBar
      className={`material-progress-circle material-progress-circle--${size}`}
      value={value}
      isIndeterminate={indeterminate}
      aria-label={ariaLabel}
      style={{ width: S, height: S }}
    >
      {indeterminate && size === 'lg' ? (
        <LoadingIndicator size={S} />
      ) : (
        <svg width={S} height={S} viewBox={`0 0 ${S} ${S}`} className={indeterminate ? 'material-progress-circle__spin' : undefined} aria-hidden>
          {indeterminate ? (
            <circle className="material-progress-circle__dash" cx={c} cy={c} r={r} pathLength={100} fill="none" strokeWidth={stroke} strokeLinecap="round" />
          ) : (
            <>
              {track && <path className="material-progress-circle__track" d={track} fill="none" strokeWidth={stroke} strokeLinecap="round" />}
              {active && <path className="material-progress-circle__active" d={active} fill="none" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" />}
            </>
          )}
        </svg>
      )}
    </RACProgressBar>
  );
};

/* ------------------------------------------------------------------ Meter */

const Meter: ThemeComponents['Meter'] = ({ label, value, minValue = 0, maxValue = 100, thresholds, showValue, formatOptions }) => {
  const tone =
    thresholds?.critical != null && value >= thresholds.critical
      ? 'critical'
      : thresholds?.warning != null && value >= thresholds.warning
        ? 'warning'
        : 'normal';
  return (
    <RACMeter className={`material-meter material-meter--${tone}`} value={value} minValue={minValue} maxValue={maxValue} formatOptions={formatOptions}>
      {({ percentage, valueText }) => (
        <>
          <div className="material-progress__header">
            <Label className="material-progress__label">{label}</Label>
            {showValue && <span className="material-progress__value">{valueText}</span>}
          </div>
          <div className="material-meter__bar">
            <span className="material-meter__fill" style={{ width: `${percentage}%` }} />
          </div>
        </>
      )}
    </RACMeter>
  );
};

/* --------------------------------------------------------------- Skeleton */

const dim = (v: number | string | undefined) => (typeof v === 'number' ? `${v}px` : v);

const Skeleton: ThemeComponents['Skeleton'] = ({ shape = 'rect', lines = 1, width, height }) => {
  if (shape === 'text') {
    return (
      <div className="material-skeleton-text" style={{ width: dim(width) }} aria-hidden>
        {Array.from({ length: Math.max(1, lines) }, (_, i) => (
          <span
            key={i}
            className="material-skeleton"
            style={{ height: dim(height), width: lines > 1 && i === lines - 1 ? '60%' : undefined }}
          />
        ))}
      </div>
    );
  }
  const size = shape === 'circle' ? (width ?? height ?? 40) : width;
  return (
    <span
      className={`material-skeleton material-skeleton--${shape}`}
      style={{ width: dim(size), height: dim(shape === 'circle' ? (height ?? size) : height) }}
      aria-hidden
    />
  );
};

/* ------------------------------------------------------------- EmptyState */

const EmptyState: ThemeComponents['EmptyState'] = ({ icon, title, description, action }) => (
  <div className="material-empty">
    {icon && <span className="material-empty__icon" aria-hidden>{icon}</span>}
    <h3 className="material-empty__title">{title}</h3>
    {description && <p className="material-empty__description">{description}</p>}
    {action && <div className="material-empty__action">{action}</div>}
  </div>
);

export const feedback: Partial<ThemeComponents> = { ToastRegion, Alert, ProgressBar, ProgressCircle, Meter, Skeleton, EmptyState };
