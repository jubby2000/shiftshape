'use client';
import type { CSSProperties } from 'react';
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
import {
  Icon,
  toastQueue,
  type AlertProps,
  type EmptyStateProps,
  type MeterProps,
  type ProgressBarProps,
  type ProgressCircleProps,
  type SkeletonProps,
  type ThemeComponents,
  type ToastRegionProps,
} from '@shiftshape/core';
import { cx } from '../lib/parts';
import { NotifIcon, notifKind } from '../lib/feedback-notification';

// Carbon: ToastRegion (ToastNotification), Alert (InlineNotification / ActionableNotification),
// ProgressBar, ProgressCircle (Loading), Meter (carbon-charts meter), Skeleton, EmptyState.
// Styles in ../styles/feedback.css.

/* ------------------------------------------------------------- ToastRegion */

/** Carbon ToastNotification, high contrast (its default: inverse fill, 3px status border, 18rem wide). */
function ToastRegion({ placement = 'bottom end' }: ToastRegionProps) {
  const dir = placement.endsWith('end') ? 'end' : placement.startsWith('top') ? 'top' : 'bottom';
  return (
    <RToastRegion queue={toastQueue} className={cx('carbon-toasts', `carbon-toasts--${placement.replace(' ', '-')}`)}>
      {({ toast }) => {
        const c = toast.content;
        const kind = notifKind[c.tone ?? 'neutral'];
        return (
          <RToast
            toast={toast}
            className={cx('carbon-notif', 'carbon-notif--toast', 'carbon-notif--high', `carbon-notif--${kind}`)}
            style={{ viewTransitionName: toast.key, viewTransitionClass: `carbon-vt carbon-vt-${dir}` } as CSSProperties}
          >
            <span className="carbon-notif__icon">
              <NotifIcon kind={kind} />
            </span>
            <div className="carbon-notif__details">
              <ToastContent className="carbon-notif__text">
                <Text slot="title" className="carbon-notif__title">
                  {c.title}
                </Text>
                {c.description && (
                  <Text slot="description" className="carbon-notif__subtitle">
                    {c.description}
                  </Text>
                )}
              </ToastContent>
              {c.action && (
                <RButton
                  className="carbon-btn carbon-btn--ghost carbon-btn--sm carbon-notif__action"
                  onPress={() => {
                    c.action?.onPress();
                    toastQueue.close(toast.key);
                  }}
                >
                  {c.action.label}
                </RButton>
              )}
            </div>
            <RButton slot="close" className="carbon-notif__close" aria-label="Close notification">
              <Icon name="close" size={16} />
            </RButton>
          </RToast>
        );
      }}
    </RToastRegion>
  );
}

/* ------------------------------------------------------------------- Alert */

/** Carbon InlineNotification, low contrast (tinted fill, 1px status border at 40%); with `action` = ActionableNotification. */
function Alert({ tone = 'neutral', title, children, action, onDismiss }: AlertProps) {
  const kind = notifKind[tone];
  return (
    <div
      className={cx('carbon-notif', 'carbon-notif--inline', 'carbon-notif--low', `carbon-notif--${kind}`)}
      role={kind === 'error' || kind === 'warning' ? 'alert' : 'status'}
    >
      <span className="carbon-notif__icon">
        <NotifIcon kind={kind} />
      </span>
      <div className="carbon-notif__details">
        <div className="carbon-notif__text">
          {title && <span className="carbon-notif__title">{title}</span>}
          {children && <span className="carbon-notif__subtitle">{children}</span>}
        </div>
        {action && (
          <RButton className="carbon-btn carbon-btn--ghost carbon-btn--sm carbon-notif__action" onPress={action.onPress}>
            {action.label}
          </RButton>
        )}
      </div>
      {onDismiss && (
        <RButton className="carbon-notif__close" aria-label="Close notification" onPress={onDismiss}>
          <Icon name="close" size={16} />
        </RButton>
      )}
    </div>
  );
}

/* ------------------------------------------------------------- ProgressBar */

function ProgressBar({ label, value, showValue, 'aria-label': ariaLabel }: ProgressBarProps) {
  return (
    <RProgressBar
      className="carbon-pbar"
      value={value}
      isIndeterminate={value === undefined}
      aria-label={label ? undefined : (ariaLabel ?? 'Progress')}
    >
      {({ percentage = 0, valueText, isIndeterminate }) => (
        <>
          {label && <Label className="carbon-pbar__label">{label}</Label>}
          <div className={cx('carbon-pbar__track', isIndeterminate && 'carbon-pbar__track--indeterminate')}>
            <div
              className="carbon-pbar__bar"
              style={isIndeterminate ? undefined : ({ '--_p': percentage / 100 } as CSSProperties)}
            />
          </div>
          {showValue && !isIndeterminate && <div className="carbon-pbar__helper">{valueText}</div>}
        </>
      )}
    </RProgressBar>
  );
}

/* ----------------------------------------------------------- ProgressCircle */

const CIRC = 276.46; // 2 * PI * 44

/**
 * Carbon Loading. sm = the small 16px spinner (48% arc, 16/100 stroke), lg = the 5.5rem default loader
 * (10/100 stroke, 81% arc), md = the same loader at 2rem. Both spin at 690ms linear. A value draws a determinate ring.
 */
function ProgressCircle({ value, size = 'md', 'aria-label': ariaLabel }: ProgressCircleProps) {
  return (
    <RProgressBar
      className={cx('carbon-pcircle', `carbon-pcircle--${size}`)}
      value={value}
      isIndeterminate={value === undefined}
      aria-label={ariaLabel ?? 'Loading'}
    >
      {({ percentage = 0, isIndeterminate }) => (
        <>
          <svg
            className={cx('carbon-pcircle__svg', isIndeterminate && 'carbon-pcircle__svg--spin')}
            viewBox="0 0 100 100"
            aria-hidden
            focusable="false"
          >
            <circle className="carbon-pcircle__track" cx={50} cy={50} r={44} />
            <circle
              className="carbon-pcircle__stroke"
              cx={50}
              cy={50}
              r={44}
              style={isIndeterminate ? undefined : ({ '--_off': CIRC * (1 - percentage / 100) } as CSSProperties)}
            />
          </svg>
          {!isIndeterminate && size !== 'sm' && <span className="carbon-pcircle__value">{Math.round(percentage)}%</span>}
        </>
      )}
    </RProgressBar>
  );
}

/* ------------------------------------------------------------------- Meter */

/** Carbon charts meter: label and value above an 8px bar; status colour + icon when thresholds are given. */
function Meter({ label, value, minValue = 0, maxValue = 100, thresholds, showValue, formatOptions }: MeterProps) {
  const status = thresholds
    ? thresholds.critical !== undefined && value >= thresholds.critical
      ? 'error'
      : thresholds.warning !== undefined && value >= thresholds.warning
        ? 'warning'
        : 'success'
    : 'none';
  return (
    <RMeter className={cx('carbon-meter', `carbon-meter--${status}`)} value={value} minValue={minValue} maxValue={maxValue} formatOptions={formatOptions}>
      {({ percentage = 0, valueText }) => (
        <>
          <div className="carbon-meter__head">
            <Label className="carbon-meter__label">{label}</Label>
            {(showValue || status !== 'none') && (
              <span className="carbon-meter__value">
                {status !== 'none' && (
                  <span className="carbon-meter__status">
                    <NotifIcon kind={status} />
                  </span>
                )}
                {showValue && valueText}
              </span>
            )}
          </div>
          <div className="carbon-meter__track">
            <div className="carbon-meter__bar" style={{ inlineSize: `${percentage}%` }} />
          </div>
        </>
      )}
    </RMeter>
  );
}

/* ---------------------------------------------------------------- Skeleton */

const dim = (v?: number | string) => (typeof v === 'number' ? `${v}px` : v);

/** Carbon SkeletonText (1rem lines, 0.5rem apart) and SkeletonPlaceholder (6.25rem square), with the 3s wipe. */
function Skeleton({ shape = 'text', lines = 3, width, height }: SkeletonProps) {
  if (shape === 'text') {
    return (
      <div className="carbon-skel-lines" aria-hidden style={{ inlineSize: dim(width) }}>
        {Array.from({ length: lines }, (_, i) => (
          <span
            key={i}
            className="carbon-skel carbon-skel--text"
            style={{ blockSize: dim(height), inlineSize: i === lines - 1 && lines > 1 ? '75%' : undefined }}
          />
        ))}
      </div>
    );
  }
  const circle = shape === 'circle';
  const size = circle ? (dim(width) ?? dim(height) ?? '3rem') : undefined;
  return (
    <span
      aria-hidden
      className={cx('carbon-skel', 'carbon-skel--block', circle && 'carbon-skel--circle')}
      style={{ inlineSize: circle ? size : (dim(width) ?? '6.25rem'), blockSize: circle ? size : (dim(height) ?? '6.25rem') }}
    />
  );
}

/* -------------------------------------------------------------- EmptyState */

function EmptyState({ icon, title, description, action, size = 'md' }: EmptyStateProps) {
  return (
    <div className={cx('carbon-empty', size === 'sm' && 'carbon-empty--sm')}>
      {icon && <span className="carbon-empty__icon">{icon}</span>}
      <h3 className="carbon-empty__title">{title}</h3>
      {description && <p className="carbon-empty__desc">{description}</p>}
      {action && <div className="carbon-empty__action">{action}</div>}
    </div>
  );
}

export const feedback: Partial<ThemeComponents> = { ToastRegion, Alert, ProgressBar, ProgressCircle, Meter, Skeleton, EmptyState };
