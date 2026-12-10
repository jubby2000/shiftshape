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
import { Spinner, cx } from '../lib/parts';
import { toneIcon } from '../lib/feedback-tone';

// Geist: ToastRegion, Alert, ProgressBar, ProgressCircle, Meter, Skeleton, EmptyState. Styles in ../styles/feedback.css.
//   ToastRegion    Geist toast (material-menu surface, 12px radius, stack that fans out on hover)
//   Alert          Geist Note (tone-100 fill, tone-400 ring, 6px radius, 14px text)
//   ProgressBar    Geist Progress (thin gray-1000 fill on a gray-alpha-400 track)
//   ProgressCircle indeterminate = Geist Spinner (12 spokes); determinate = a ring
//   Meter          capacity bar (Geist "Capacity"/Gauge family) whose fill follows the thresholds
//   Skeleton       Geist Skeleton (gray-alpha fill + shimmer)
//   EmptyState     Geist Empty State (icon tile, 16px heading, 14px gray-900 copy)

/* ------------------------------------------------------------- ToastRegion */

function ToastRegion({ placement = 'bottom end' }: ToastRegionProps) {
  const dir = placement.endsWith('end') ? 'end' : placement.startsWith('top') ? 'top' : 'bottom';
  return (
    <RToastRegion queue={toastQueue} className={cx('geist-toasts', `geist-toasts--${placement.replace(' ', '-')}`)}>
      {({ toast }) => {
        const c = toast.content;
        const tone = c.tone ?? 'neutral';
        return (
          <RToast
            toast={toast}
            className={cx('geist-toast', `geist-tone--${tone}`)}
            style={{ viewTransitionName: toast.key, viewTransitionClass: `geist-vt geist-vt-${dir}` } as CSSProperties}
          >
            {tone !== 'neutral' && (
              <span className="geist-toast__icon" aria-hidden>
                <Icon name={toneIcon[tone]} size={16} />
              </span>
            )}
            <ToastContent className="geist-toast__body">
              <Text slot="title" className="geist-toast__title">
                {c.title}
              </Text>
              {c.description && (
                <Text slot="description" className="geist-toast__desc">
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
            <RButton slot="close" className="geist-toast__close" aria-label="Dismiss">
              <Icon name="close" size={16} />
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
    <div className={cx('geist-note', `geist-tone--${tone}`)} role={tone === 'critical' || tone === 'warning' ? 'alert' : 'status'}>
      <span className="geist-note__icon" aria-hidden>
        <Icon name={toneIcon[tone]} size={16} />
      </span>
      <div className="geist-note__body">
        {title && <div className="geist-note__title">{title}</div>}
        {children && <div className="geist-note__text">{children}</div>}
      </div>
      {action && (
        <Button size="sm" variant="secondary" tone={tone === 'critical' ? 'critical' : 'accent'} onPress={action.onPress}>
          {action.label}
        </Button>
      )}
      {onDismiss && (
        <RButton className="geist-note__close" aria-label="Dismiss" onPress={onDismiss}>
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
      className={cx('geist-pbar', showValue && !label && value !== undefined && 'geist-pbar--inline')}
      value={value}
      isIndeterminate={value === undefined}
      aria-label={label ? undefined : (ariaLabel ?? 'Progress')}
    >
      {({ percentage, valueText, isIndeterminate }) => (
        <>
          {(label || showValue) && (
            <div className="geist-pbar__head">
              {label && <Label className="geist-label geist-pbar__label">{label}</Label>}
              {showValue && !isIndeterminate && <span className="geist-pbar__value">{valueText}</span>}
            </div>
          )}
          <div className="geist-pbar__track">
            <div className="geist-pbar__fill" style={isIndeterminate ? undefined : { width: `${percentage}%` }} />
          </div>
        </>
      )}
    </RProgressBar>
  );
}

/* ----------------------------------------------------------- ProgressCircle */

const px = { sm: 16, md: 24, lg: 40 } as const;
const R = 10;
const C = 2 * Math.PI * R;

function ProgressCircle({ value, size = 'md', 'aria-label': ariaLabel }: ProgressCircleProps) {
  return (
    <RProgressBar
      className={cx('geist-pcircle', `geist-pcircle--${size}`)}
      value={value}
      isIndeterminate={value === undefined}
      aria-label={ariaLabel ?? 'Loading'}
      style={{ '--pc-size': `${px[size]}px` } as CSSProperties}
    >
      {({ percentage = 0, isIndeterminate }) =>
        isIndeterminate ? (
          <Spinner size={px[size]} />
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden>
            <circle className="geist-pcircle__track" cx="12" cy="12" r={R} />
            <circle
              className="geist-pcircle__fill"
              cx="12"
              cy="12"
              r={R}
              strokeDasharray={C}
              strokeDashoffset={C * (1 - percentage / 100)}
              transform="rotate(-90 12 12)"
            />
          </svg>
        )
      }
    </RProgressBar>
  );
}

/* ------------------------------------------------------------------- Meter */

function Meter({ label, value, minValue = 0, maxValue = 100, thresholds, showValue, formatOptions }: MeterProps) {
  const tone =
    thresholds?.critical !== undefined && value >= thresholds.critical
      ? 'critical'
      : thresholds?.warning !== undefined && value >= thresholds.warning
        ? 'warning'
        : thresholds
          ? 'positive'
          : 'neutral';
  return (
    <RMeter className={cx('geist-meter', `geist-tone--${tone}`)} value={value} minValue={minValue} maxValue={maxValue} formatOptions={formatOptions}>
      {({ percentage = 0, valueText }) => (
        <>
          <div className="geist-pbar__head">
            <Label className="geist-label geist-pbar__label">{label}</Label>
            {showValue && <span className="geist-pbar__value">{valueText}</span>}
          </div>
          <div className="geist-meter__track">
            <div className="geist-meter__fill" style={{ width: `${percentage}%` }} />
          </div>
        </>
      )}
    </RMeter>
  );
}

/* ---------------------------------------------------------------- Skeleton */

const dim = (v?: number | string) => (typeof v === 'number' ? `${v}px` : v);

function Skeleton({ shape = 'text', lines = 3, width, height }: SkeletonProps) {
  if (shape === 'text') {
    return (
      <div className="geist-skel-lines" aria-hidden style={{ width: dim(width) }}>
        {Array.from({ length: lines }, (_, i) => (
          <span key={i} className="geist-skel" style={{ height: dim(height), width: i === lines - 1 && lines > 1 ? '60%' : undefined }} />
        ))}
      </div>
    );
  }
  const circle = shape === 'circle';
  const size = circle ? (dim(width) ?? dim(height) ?? '48px') : undefined;
  return (
    <span
      aria-hidden
      className={cx('geist-skel', 'geist-skel--block', circle && 'geist-skel--circle')}
      style={{ width: circle ? size : (dim(width) ?? '100%'), height: circle ? size : (dim(height) ?? '96px') }}
    />
  );
}

/* -------------------------------------------------------------- EmptyState */

function EmptyState({ icon, title, description, action, size = 'md' }: EmptyStateProps) {
  return (
    <div className={cx('geist-empty', size === 'sm' && 'geist-empty--sm')}>
      {icon && <span className="geist-empty__icon">{icon}</span>}
      <h3 className="geist-empty__title">{title}</h3>
      {description && <p className="geist-empty__desc">{description}</p>}
      {action && <div className="geist-empty__action">{action}</div>}
    </div>
  );
}

export const feedback: Partial<ThemeComponents> = { ToastRegion, Alert, ProgressBar, ProgressCircle, Meter, Skeleton, EmptyState };
