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
  Button,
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
import { toneIcon } from '../lib/feedback-tone';

// Linear: ToastRegion, Alert, ProgressBar, ProgressCircle, Meter, Skeleton, EmptyState. Styles in ../styles/feedback.css.

/* ------------------------------------------------------------- ToastRegion */

function ToastRegion({ placement = 'bottom end' }: ToastRegionProps) {
  const dir = placement.endsWith('end') ? 'end' : placement.startsWith('top') ? 'top' : 'bottom';
  return (
    <RToastRegion queue={toastQueue} className={cx('ln-toasts', `ln-toasts--${placement.replace(' ', '-')}`)}>
      {({ toast }) => {
        const c = toast.content;
        const tone = c.tone ?? 'neutral';
        return (
          <RToast
            toast={toast}
            className={cx('ln-toast', `ln-tone--${tone}`)}
            style={{ viewTransitionName: toast.key, viewTransitionClass: `ln-vt ln-vt-${dir}` } as CSSProperties}
          >
            <span className="ln-toast__icon" aria-hidden>
              <Icon name={toneIcon[tone]} size={16} />
            </span>
            <ToastContent className="ln-toast__body">
              <Text slot="title" className="ln-toast__title">
                {c.title}
              </Text>
              {c.description && (
                <Text slot="description" className="ln-toast__desc">
                  {c.description}
                </Text>
              )}
            </ToastContent>
            {c.action && (
              <Button
                size="sm"
                variant="secondary"
                onPress={() => {
                  c.action?.onPress();
                  toastQueue.close(toast.key);
                }}
              >
                {c.action.label}
              </Button>
            )}
            <RButton slot="close" className="ln-focusable ln-toast__close" aria-label="Dismiss">
              <Icon name="close" size={14} />
            </RButton>
          </RToast>
        );
      }}
    </RToastRegion>
  );
}

/* ------------------------------------------------------------------- Alert */

function Alert({ tone = 'neutral', title, children, action, onDismiss }: AlertProps) {
  return (
    <div className={cx('ln-alert', `ln-tone--${tone}`)} role={tone === 'critical' || tone === 'warning' ? 'alert' : 'status'}>
      <span className="ln-alert__icon" aria-hidden>
        <Icon name={toneIcon[tone]} size={16} />
      </span>
      <div className="ln-alert__body">
        {title && <div className="ln-alert__title">{title}</div>}
        {children && <div className="ln-alert__text">{children}</div>}
      </div>
      {action && (
        <Button size="sm" variant="secondary" onPress={action.onPress}>
          {action.label}
        </Button>
      )}
      {onDismiss && (
        <RButton className="ln-focusable ln-alert__close" aria-label="Dismiss" onPress={onDismiss}>
          <Icon name="close" size={14} />
        </RButton>
      )}
    </div>
  );
}

/* ------------------------------------------------------------- ProgressBar */

function ProgressBar({ label, value, showValue, 'aria-label': ariaLabel }: ProgressBarProps) {
  const indeterminate = value === undefined;
  return (
    <RProgressBar className="ln-bar" value={value} isIndeterminate={indeterminate} aria-label={label ? undefined : (ariaLabel ?? 'Progress')}>
      {({ percentage, valueText }) => (
        <>
          {(label || (showValue && !indeterminate)) && (
            <div className="ln-bar__head">
              {label && <Label className="ln-bar__label">{label}</Label>}
              {showValue && !indeterminate && <span className="ln-bar__value">{valueText}</span>}
            </div>
          )}
          <div className="ln-bar__track">
            <div className="ln-bar__fill" style={indeterminate ? undefined : { width: `${percentage}%` }} />
          </div>
        </>
      )}
    </RProgressBar>
  );
}

/* ----------------------------------------------------------- ProgressCircle */

// Linear's project / cycle progress glyph: a thin ring with a pie sector filling the middle.
// Geometry on a 16 grid: ring r=6.25 stroke 1.5; pie = r=2 circle stroked 4 wide as a dasharray.
const PIE_C = 2 * Math.PI * 2;

function ProgressCircle({ value, size = 'md', 'aria-label': ariaLabel }: ProgressCircleProps) {
  const indeterminate = value === undefined;
  return (
    <RProgressBar className={cx('ln-circle', `ln-circle--${size}`)} value={value} isIndeterminate={indeterminate} aria-label={ariaLabel ?? 'Progress'}>
      {({ percentage }) => (
        <svg viewBox="0 0 16 16" fill="none" aria-hidden focusable="false" className={cx('ln-circle__svg', indeterminate && 'ln-circle__svg--spin')}>
          {indeterminate ? (
            <>
              <circle className="ln-circle__track" cx="8" cy="8" r="6.25" strokeWidth="1.5" />
              <path className="ln-circle__arc" d="M8 1.75a6.25 6.25 0 0 1 6.25 6.25" strokeWidth="1.5" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle className="ln-circle__ring" cx="8" cy="8" r="6.25" strokeWidth="1.5" />
              <circle
                className="ln-circle__pie"
                cx="8"
                cy="8"
                r="2"
                strokeWidth="4"
                strokeDasharray={`${(PIE_C * (percentage ?? 0)) / 100} ${PIE_C}`}
                transform="rotate(-90 8 8)"
              />
            </>
          )}
        </svg>
      )}
    </RProgressBar>
  );
}

/* ------------------------------------------------------------------- Meter */

function Meter({ label, value, minValue = 0, maxValue = 100, thresholds, showValue = true, formatOptions }: MeterProps) {
  const tone = thresholds?.critical !== undefined && value >= thresholds.critical ? 'critical' : thresholds?.warning !== undefined && value >= thresholds.warning ? 'warning' : 'accent';
  return (
    <RMeter className={cx('ln-bar ln-meter', `ln-tone--${tone}`)} value={value} minValue={minValue} maxValue={maxValue} formatOptions={formatOptions}>
      {({ percentage, valueText }) => (
        <>
          <div className="ln-bar__head">
            <Label className="ln-bar__label">{label}</Label>
            {showValue && <span className="ln-bar__value">{valueText}</span>}
          </div>
          <div className="ln-bar__track">
            <div className="ln-bar__fill" style={{ width: `${percentage}%` }} />
          </div>
        </>
      )}
    </RMeter>
  );
}

/* ---------------------------------------------------------------- Skeleton */

function Skeleton({ shape = 'text', lines = 3, width, height }: SkeletonProps) {
  if (shape === 'text') {
    return (
      <div className="ln-skel-text" style={{ width }} aria-hidden>
        {Array.from({ length: Math.max(1, lines) }, (_, i) => (
          <span key={i} className="ln-skel" style={{ width: lines > 1 && i === lines - 1 ? '60%' : undefined, height }} />
        ))}
      </div>
    );
  }
  const size = shape === 'circle' ? (width ?? height ?? 40) : undefined;
  return (
    <span
      className={cx('ln-skel', `ln-skel--${shape}`)}
      style={{ width: size ?? width, height: shape === 'circle' ? (height ?? size) : (height ?? 64) }}
      aria-hidden
    />
  );
}

/* -------------------------------------------------------------- EmptyState */

function EmptyState({ icon, title, description, action, size = 'md' }: EmptyStateProps) {
  return (
    <div className={cx('ln-empty', size === 'sm' && 'ln-empty--sm')}>
      {icon && (
        <span className="ln-empty__icon" aria-hidden>
          {icon}
        </span>
      )}
      <h3 className="ln-empty__title">{title}</h3>
      {description && <p className="ln-empty__desc">{description}</p>}
      {action && <div className="ln-empty__action">{action}</div>}
    </div>
  );
}

export const feedback: Partial<ThemeComponents> = { ToastRegion, Alert, ProgressBar, ProgressCircle, Meter, Skeleton, EmptyState };
