'use client';
import type { CSSProperties, ReactNode } from 'react';
import {
  Button as RButton,
  Label,
  Meter as RMeter,
  ProgressBar as RProgressBar,
  Text,
  UNSTABLE_Toast as RToast,
  UNSTABLE_ToastContent as ToastContent,
  UNSTABLE_ToastRegion as RToastRegion,
} from 'react-aria-components';
import { toastQueue, type ThemeComponents, type Tone } from '@shiftshape/core';
import { icons } from '../icons';
import { FluentSpinner } from '../lib/spinner';
import { DismissButton, FButton } from '../lib/overlays-parts';

// Fluent 2: ToastRegion, Alert, ProgressBar, ProgressCircle, Meter, Skeleton, EmptyState. Styles in ../styles/feedback.css
// (every number there names the react-components hook it comes from).

const Info = icons.info!;
const Success = icons.success!;
const Warning = icons.warning!;
const Err = icons.error!;

const toneIcon: Record<Tone, ReactNode> = {
  neutral: null,
  accent: <Info />,
  positive: <Success />,
  warning: <Warning />,
  critical: <Err />,
};

/* ------------------------------------------------------------ ToastRegion */

// Enter / exit / reflow run as a View Transition (core's toastQueue.wrapUpdate). The pseudo-elements live on the
// document, outside the themed root, so the motion tokens are inlined: durationNormal 200ms, curveDecelerateMid.
const TOAST_VT_CSS = `
::view-transition-group(.fl-toast) { animation-duration: 200ms; animation-timing-function: cubic-bezier(0, 0, 0, 1); }
::view-transition-new(.fl-toast):only-child { animation: fl-toast-in 200ms cubic-bezier(0, 0, 0, 1) both; }
::view-transition-old(.fl-toast):only-child { animation: fl-toast-out 100ms cubic-bezier(0.8, 0, 0.78, 1) both; }
@keyframes fl-toast-in { from { opacity: 0; transform: translateY(16px); } }
@keyframes fl-toast-out { to { opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(.fl-toast) { animation-duration: 1ms; }
  ::view-transition-new(.fl-toast):only-child { animation: fl-toast-out 100ms linear reverse both; }
}`;

const ToastRegion: ThemeComponents['ToastRegion'] = ({ placement = 'bottom end' }) => (
  <>
    <style>{TOAST_VT_CSS}</style>
    <RToastRegion queue={toastQueue} className={`fluent-toaster fluent-toaster--${placement.replace(' ', '-')}`}>
      {({ toast }) => {
        const { title, description, tone = 'neutral', action } = toast.content;
        return (
          <RToast
            toast={toast}
            className="fluent-toast"
            data-tone={tone}
            style={{ viewTransitionName: `fl-toast-${String(toast.key).replace(/[^\w-]/g, '')}`, viewTransitionClass: 'fl-toast' } as CSSProperties}
          >
            {tone !== 'neutral' && (
              <span className="fluent-toast__icon fluent-icon" aria-hidden>
                {toneIcon[tone]}
              </span>
            )}
            <ToastContent className="fluent-toast__content">
              <Text slot="title" className="fluent-toast__title">
                {title}
              </Text>
              {description && (
                <Text slot="description" className="fluent-toast__body">
                  {description}
                </Text>
              )}
              {action && (
                <RButton
                  className="fluent-toast__action"
                  onPress={() => {
                    action.onPress();
                    toastQueue.close(toast.key);
                  }}
                >
                  {action.label}
                </RButton>
              )}
            </ToastContent>
            {/* a dismiss button for toasts that do not time out */}
            {toast.timeout == null && <DismissButton slot="close" label="Dismiss" size="sm" />}
          </RToast>
        );
      }}
    </RToastRegion>
  </>
);

/* ------------------------------------------------------------------ Alert */

// MessageBar intents: neutral/accent -> info, positive -> success, warning -> warning, critical -> error.
const Alert: ThemeComponents['Alert'] = ({ tone = 'neutral', title, children, action, onDismiss }) => (
  <div className="fluent-messagebar" data-tone={tone} role={tone === 'critical' || tone === 'warning' ? 'alert' : 'status'}>
    <span className="fluent-messagebar__icon fluent-icon" aria-hidden>
      {tone === 'neutral' ? <Info /> : toneIcon[tone]}
    </span>
    <div className="fluent-messagebar__body">
      {title && <span className="fluent-messagebar__title">{title}</span>}
      {children && <span className="fluent-messagebar__text">{children}</span>}
    </div>
    {(action || onDismiss) && (
      <div className="fluent-messagebar__actions">
        {action && (
          <FButton size="sm" onPress={action.onPress}>
            {action.label}
          </FButton>
        )}
        {onDismiss && <DismissButton onPress={onDismiss} label="Dismiss" size="sm" />}
      </div>
    )}
  </div>
);

/* ------------------------------------------------------------ ProgressBar */

const ProgressBar: ThemeComponents['ProgressBar'] = ({ label, value, showValue, 'aria-label': ariaLabel }) => (
  <RProgressBar className="fluent-progress" value={value} isIndeterminate={value == null} aria-label={label ? undefined : (ariaLabel ?? 'Progress')}>
    {({ percentage, valueText, isIndeterminate }) => (
      <>
        {(label || (showValue && !isIndeterminate)) && (
          <div className="fluent-progress__header">
            {label && <Label className="fluent-progress__label">{label}</Label>}
            {showValue && !isIndeterminate && <span className="fluent-progress__value">{valueText}</span>}
          </div>
        )}
        <div className="fluent-progress__track">
          <span className="fluent-progress__bar" style={isIndeterminate ? undefined : { width: `${percentage ?? 0}%` }} />
        </div>
      </>
    )}
  </RProgressBar>
);

/* ---------------------------------------------------------- ProgressCircle */

// Spinner sizes (react-spinner): extra-small 24, medium 32 (default), huge 44. Stroke 2 / 3 / 4 as in lib/spinner.
const CIRCLE = { sm: { size: 24, stroke: 2 }, md: { size: 32, stroke: 3 }, lg: { size: 44, stroke: 4 } } as const;

const ProgressCircle: ThemeComponents['ProgressCircle'] = ({ value, size = 'md', 'aria-label': ariaLabel = 'Loading' }) => {
  const { size: S, stroke } = CIRCLE[size];
  const r = (S - stroke) / 2;
  const c = 2 * Math.PI * r;
  const indeterminate = value == null;
  return (
    <RProgressBar className="fluent-progress-circle" value={value} isIndeterminate={indeterminate} aria-label={ariaLabel} style={{ width: S, height: S }}>
      {({ percentage }) =>
        indeterminate ? (
          <FluentSpinner size={S} />
        ) : (
          <svg width={S} height={S} viewBox={`0 0 ${S} ${S}`} aria-hidden>
            <circle className="fluent-progress-circle__track" cx={S / 2} cy={S / 2} r={r} fill="none" strokeWidth={stroke} />
            <circle
              className="fluent-progress-circle__arc"
              cx={S / 2}
              cy={S / 2}
              r={r}
              fill="none"
              strokeWidth={stroke}
              strokeDasharray={c}
              strokeDashoffset={c * (1 - (percentage ?? 0) / 100)}
              transform={`rotate(-90 ${S / 2} ${S / 2})`}
            />
          </svg>
        )
      }
    </RProgressBar>
  );
};

/* ------------------------------------------------------------------ Meter */

// Fluent has no Meter. It is the ProgressBar (large, 4px) with the validation bar colors.
const Meter: ThemeComponents['Meter'] = ({ label, value, minValue = 0, maxValue = 100, thresholds, showValue, formatOptions }) => {
  const tone =
    thresholds?.critical != null && value >= thresholds.critical ? 'error' : thresholds?.warning != null && value >= thresholds.warning ? 'warning' : 'normal';
  return (
    <RMeter className="fluent-progress fluent-meter" data-validation={tone} value={value} minValue={minValue} maxValue={maxValue} formatOptions={formatOptions}>
      {({ percentage, valueText }) => (
        <>
          <div className="fluent-progress__header">
            <Label className="fluent-progress__label">{label}</Label>
            {showValue && <span className="fluent-progress__value">{valueText}</span>}
          </div>
          <div className="fluent-progress__track">
            <span className="fluent-progress__bar" style={{ width: `${percentage}%` }} />
          </div>
        </>
      )}
    </RMeter>
  );
};

/* --------------------------------------------------------------- Skeleton */

const dim = (v: number | string | undefined) => (typeof v === 'number' ? `${v}px` : v);

const Skeleton: ThemeComponents['Skeleton'] = ({ shape = 'rect', lines = 1, width, height }) => {
  if (shape === 'text') {
    return (
      <div className="fluent-skeleton-text" style={{ width: dim(width) }} aria-hidden>
        {Array.from({ length: Math.max(1, lines) }, (_, i) => (
          <span key={i} className="fluent-skeleton" style={{ height: dim(height), width: lines > 1 && i === lines - 1 ? '60%' : undefined }} />
        ))}
      </div>
    );
  }
  const size = shape === 'circle' ? (width ?? height ?? 40) : width;
  return <span className="fluent-skeleton" data-shape={shape} style={{ width: dim(size), height: dim(shape === 'circle' ? (height ?? size) : height) }} aria-hidden />;
};

/* ------------------------------------------------------------- EmptyState */

const EmptyState: ThemeComponents['EmptyState'] = ({ icon, title, description, action, size = 'md' }) => (
  <div className="fluent-empty" data-size={size}>
    {icon && (
      <span className="fluent-empty__icon fluent-icon" aria-hidden>
        {icon}
      </span>
    )}
    <h3 className="fluent-empty__title">{title}</h3>
    {description && <p className="fluent-empty__description">{description}</p>}
    {action && <div className="fluent-empty__action">{action}</div>}
  </div>
);

export const feedback: Partial<ThemeComponents> = { ToastRegion, Alert, ProgressBar, ProgressCircle, Meter, Skeleton, EmptyState };
