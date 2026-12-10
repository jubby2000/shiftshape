'use client';
import type { CSSProperties } from 'react';
import {
  Button as RACButton,
  Label,
  type QueuedToast,
  Meter as RACMeter,
  ProgressBar as RACProgressBar,
  Text,
  UNSTABLE_Toast as Toast,
  UNSTABLE_ToastContent as ToastContent,
  UNSTABLE_ToastRegion as RACToastRegion,
} from 'react-aria-components';
import { toastQueue, type ThemeComponents, type ToastOptions } from '@shiftshape/core';
import { useGlass } from '../lib/glass';
import { usePlatform } from '../lib/platform';
import { Spinner, ToneSymbol } from '../lib/feedback-symbols';
import { XGlyph, cx } from '../lib/overlays-common';

// Apple: ToastRegion, Alert, ProgressBar, ProgressCircle, Meter, Skeleton, EmptyState.
// Styles for this group live in ../styles/feedback.css (sources are cited there).

/* ------------------------------------------------------------- ToastRegion */
function GlassToast({ toast, ios }: { toast: QueuedToast<ToastOptions>; ios: boolean }) {
  const c = toast.content;
  const g = useGlass({ material: 'regular', radius: ios ? 22 : 14 });
  const tone = c.tone ?? 'neutral';
  return (
    <Toast
      ref={g.ref}
      toast={toast}
      style={g.style}
      className={cx(g.className, 'glass-toast', `glass-toast--${tone}`, ios ? 'glass-toast--ios' : 'glass-toast--mac')}
    >
      {(c.tone ?? false) && (
        <span className="glass-toast__symbol" aria-hidden>
          <ToneSymbol tone={tone} />
        </span>
      )}
      <ToastContent className="glass-toast__text">
        <Text slot="title" className="glass-toast__title">
          {c.title}
        </Text>
        {c.description && (
          <Text slot="description" className="glass-toast__desc">
            {c.description}
          </Text>
        )}
      </ToastContent>
      {c.action && (
        <RACButton
          className="glass-toast__action"
          onPress={() => {
            c.action!.onPress();
            toastQueue.close(toast.key);
          }}
        >
          {c.action.label}
        </RACButton>
      )}
      <RACButton slot="close" className="glass-toast__close" aria-label="Dismiss">
        <XGlyph />
      </RACButton>
    </Toast>
  );
}

const ToastRegion: ThemeComponents['ToastRegion'] = ({ placement }) => {
  const ios = usePlatform() === 'ios';
  // iOS banners drop from the top centre; macOS notifications arrive at the top right.
  const p = placement ?? (ios ? 'top' : 'top end');
  return (
    <RACToastRegion queue={toastQueue} className={cx('glass-toasts', `glass-toasts--${p.replace(' ', '-')}`)} aria-label="Notifications">
      {({ toast }) => <GlassToast key={toast.key} toast={toast} ios={ios} />}
    </RACToastRegion>
  );
};

/* ------------------------------------------------------------------- Alert */
const Alert: ThemeComponents['Alert'] = ({ tone = 'neutral', title, children, action, onDismiss }) => {
  const mac = usePlatform() !== 'ios';
  return (
    <div role={tone === 'critical' || tone === 'warning' ? 'alert' : 'status'} className={cx('glass-alert', `glass-alert--${tone}`)}>
      <span className="glass-alert__symbol" aria-hidden>
        <ToneSymbol tone={tone} />
      </span>
      <div className="glass-alert__text">
        {title && <div className="glass-alert__title">{title}</div>}
        {children && <div className="glass-alert__body">{children}</div>}
      </div>
      {action &&
        (mac ? (
          <RACButton className="glass-button glass-button--secondary glass-button--sm glass-alert__action" onPress={action.onPress}>
            <span className="glass-button__label">{action.label}</span>
          </RACButton>
        ) : (
          <RACButton className="glass-alert__action glass-alert__action--text" onPress={action.onPress}>
            {action.label}
          </RACButton>
        ))}
      {onDismiss && (
        <RACButton className="glass-alert__close" aria-label="Dismiss" onPress={onDismiss}>
          <XGlyph />
        </RACButton>
      )}
    </div>
  );
};

/* ------------------------------------------------------------- ProgressBar */
const ProgressBar: ThemeComponents['ProgressBar'] = ({ label, value, showValue, 'aria-label': ariaLabel }) => {
  const ios = usePlatform() === 'ios';
  return (
  <RACProgressBar value={value} isIndeterminate={value === undefined} aria-label={label ? undefined : (ariaLabel ?? 'Progress')} className={({ isIndeterminate }) => cx('glass-pbar', ios ? 'glass-pbar--ios' : 'glass-pbar--mac', isIndeterminate && 'is-indeterminate')}>
    {({ percentage, valueText, isIndeterminate }) => (
      <>
        {(label || (showValue && !isIndeterminate)) && (
          <div className="glass-pbar__head">
            {label ? <Label className="glass-pbar__label">{label}</Label> : <span />}
            {showValue && !isIndeterminate && <span className="glass-pbar__value">{valueText}</span>}
          </div>
        )}
        <div className="glass-pbar__track">
          <div className="glass-pbar__fill" style={isIndeterminate ? undefined : { width: `${percentage}%` }} />
        </div>
      </>
    )}
  </RACProgressBar>
  );
};

/* ----------------------------------------------------------- ProgressCircle */
// iOS UIActivityIndicatorView: medium 20pt / large 37pt, 8 spokes (12 at large).
// macOS NSProgressIndicator spinning: small 16 / regular 32, 12 spokes.
const circleSize = { ios: { sm: 16, md: 20, lg: 37 }, macos: { sm: 16, md: 20, lg: 32 } } as const;

const ProgressCircle: ThemeComponents['ProgressCircle'] = ({ value, size = 'md', 'aria-label': ariaLabel }) => {
  const plat = usePlatform();
  const px = circleSize[plat][size];
  const spokes = plat === 'ios' && size !== 'lg' ? 8 : 12;
  return (
    <RACProgressBar value={value} isIndeterminate={value === undefined} aria-label={ariaLabel ?? 'Loading'} className="glass-pcircle" style={{ width: px, height: px }}>
      {({ percentage, isIndeterminate }) =>
        isIndeterminate ? (
          <Spinner spokes={spokes} size={px} />
        ) : plat === 'ios' ? (
          // iOS has no determinate circular indicator; a ring is the idiom used by Apple apps (Files, App Store downloads).
          <svg viewBox="0 0 24 24" width={px} height={px} aria-hidden focusable="false">
            <circle className="glass-pcircle__track" cx="12" cy="12" r="9.5" fill="none" strokeWidth="3" />
            <circle
              className="glass-pcircle__arc"
              cx="12"
              cy="12"
              r="9.5"
              fill="none"
              strokeWidth="3"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray={`${percentage} 100`}
              transform="rotate(-90 12 12)"
            />
          </svg>
        ) : (
          // macOS (Finder / Safari downloads): an outlined circle with a filled pie wedge.
          <svg viewBox="0 0 24 24" width={px} height={px} aria-hidden focusable="false">
            <circle className="glass-pcircle__outline" cx="12" cy="12" r="10.6" fill="none" strokeWidth="1.6" />
            <circle
              className="glass-pcircle__pie"
              cx="12"
              cy="12"
              r="5.2"
              fill="none"
              strokeWidth="10.4"
              pathLength={100}
              strokeDasharray={`${percentage} 100`}
              transform="rotate(-90 12 12)"
            />
          </svg>
        )
      }
    </RACProgressBar>
  );
};

/* ------------------------------------------------------------------- Meter */
// NSLevelIndicator (capacity style): discrete segments, green until warning, yellow, then red.
// iOS has no level indicator; a continuous capsule in the same colors stands in (SwiftUI Gauge, linearCapacity).
const SEGMENTS = 20;

const Meter: ThemeComponents['Meter'] = ({ label, value, minValue = 0, maxValue = 100, thresholds, showValue, formatOptions }) => {
  const ios = usePlatform() === 'ios';
  const tone =
    thresholds?.critical !== undefined && value >= thresholds.critical
      ? 'critical'
      : thresholds?.warning !== undefined && value >= thresholds.warning
        ? 'warning'
        : 'positive';
  return (
    <RACMeter value={value} minValue={minValue} maxValue={maxValue} formatOptions={formatOptions} className={cx('glass-meter', `glass-meter--${tone}`)}>
      {({ percentage, valueText }) => {
        const on = percentage > 0 ? Math.max(1, Math.round((percentage / 100) * SEGMENTS)) : 0;
        return (
          <>
            <div className="glass-meter__head">
              <Label className="glass-meter__label">{label}</Label>
              {showValue && <span className="glass-meter__value">{valueText}</span>}
            </div>
            <div className="glass-meter__track">
              {ios ? (
                <div className="glass-meter__fill" style={{ width: `${percentage}%` } as CSSProperties} />
              ) : (
                Array.from({ length: SEGMENTS }, (_, i) => <span key={i} className="glass-meter__seg" data-on={i < on ? '' : undefined} />)
              )}
            </div>
          </>
        );
      }}
    </RACMeter>
  );
};

/* ---------------------------------------------------------------- Skeleton */
// UIKit / SwiftUI `.redacted(reason: .placeholder)`: rounded systemFill bars. A faint shimmer sweeps across.
const Skeleton: ThemeComponents['Skeleton'] = ({ shape = 'text', lines = 3, width, height }) => {
  if (shape === 'text') {
    return (
      <div className="glass-skel-lines" aria-hidden style={{ width }}>
        {Array.from({ length: Math.max(1, lines) }, (_, i) => (
          <span key={i} className="glass-skel" style={{ width: i === lines - 1 && lines > 1 ? '60%' : '100%', height }} />
        ))}
      </div>
    );
  }
  return <span aria-hidden className={cx('glass-skel', shape === 'circle' && 'glass-skel--circle')} style={{ width: width ?? (shape === 'circle' ? 40 : '100%'), height: height ?? (shape === 'circle' ? (width ?? 40) : 80) }} />;
};

/* -------------------------------------------------------------- EmptyState */
// ContentUnavailableView: large symbol in secondaryLabel, title2 bold, callout description, then actions.
const EmptyState: ThemeComponents['EmptyState'] = ({ icon, title, description, action, size = 'md' }) => (
  <div className={cx('glass-empty', size === 'sm' && 'glass-empty--sm')}>
    {icon && (
      <div className="glass-empty__icon" aria-hidden>
        {icon}
      </div>
    )}
    <h2 className="glass-empty__title">{title}</h2>
    {description && <p className="glass-empty__desc">{description}</p>}
    {action && <div className="glass-empty__action">{action}</div>}
  </div>
);

export const feedback: Partial<ThemeComponents> = { ToastRegion, Alert, ProgressBar, ProgressCircle, Meter, Skeleton, EmptyState };
