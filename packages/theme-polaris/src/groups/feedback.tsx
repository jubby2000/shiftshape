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
import { bannerTone, toneIcon } from '../lib/feedback-tone';

// Polaris: Toast (Frame), Banner, ProgressBar, Spinner, Skeleton*, EmptyState. Styles in ../styles/feedback.css.

/* ------------------------------------------------------------- ToastRegion */

// Polaris shows toasts bottom centre. The contract's 'bottom' maps to that; the others honour the contract.
function ToastRegion({ placement = 'bottom' }: ToastRegionProps) {
  return (
    <RToastRegion queue={toastQueue} className={cx('polaris-toasts', `polaris-toasts--${placement.replace(' ', '-')}`)}>
      {({ toast }) => {
        const c = toast.content;
        const tone = c.tone ?? 'neutral';
        return (
          <RToast
            toast={toast}
            className={cx('polaris-toast', tone === 'critical' && 'polaris-toast--critical')}
            style={{ viewTransitionName: toast.key } as CSSProperties}
          >
            {tone !== 'neutral' && tone !== 'critical' && (
              <span className={cx('polaris-toast__icon', `polaris-toast__icon--${tone}`)} aria-hidden>
                <Icon name={toneIcon[tone]} size={20} />
              </span>
            )}
            <ToastContent className="polaris-toast__body">
              <Text slot="title" className="polaris-toast__title">
                {c.title}
              </Text>
              {c.description && (
                <Text slot="description" className="polaris-toast__desc">
                  {c.description}
                </Text>
              )}
            </ToastContent>
            {c.action && (
              <RButton
                className="polaris-toast__action"
                onPress={() => {
                  c.action?.onPress();
                  toastQueue.close(toast.key);
                }}
              >
                {c.action.label}
              </RButton>
            )}
            <RButton slot="close" className="polaris-toast__close" aria-label="Dismiss">
              <Icon name="close" size={20} />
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
    <div className={cx('polaris-banner', `polaris-banner--${bannerTone[tone]}`)} role={tone === 'critical' || tone === 'warning' ? 'alert' : 'status'}>
      <span className="polaris-banner__icon" aria-hidden>
        <Icon name={toneIcon[tone]} size={20} />
      </span>
      <div className="polaris-banner__body">
        {title && <div className="polaris-banner__title">{title}</div>}
        {children && <div className="polaris-banner__text">{children}</div>}
        {action && (
          <div className="polaris-banner__actions">
            <Button size="sm" variant="secondary" onPress={action.onPress}>
              {action.label}
            </Button>
          </div>
        )}
      </div>
      {onDismiss && (
        <RButton className="polaris-banner__close" aria-label="Dismiss" onPress={onDismiss}>
          <Icon name="close" size={20} />
        </RButton>
      )}
    </div>
  );
}

/* ------------------------------------------------------------- ProgressBar */

function ProgressBar({ label, value, showValue, 'aria-label': ariaLabel }: ProgressBarProps) {
  return (
    <RProgressBar className="polaris-pbar" value={value} isIndeterminate={value === undefined} aria-label={label ? undefined : (ariaLabel ?? 'Progress')}>
      {({ percentage, valueText, isIndeterminate }) => (
        <>
          {(label || showValue) && (
            <div className="polaris-pbar__head">
              {label && <Label className="polaris-label">{label}</Label>}
              {showValue && !isIndeterminate && <span className="polaris-pbar__value">{valueText}</span>}
            </div>
          )}
          <div className="polaris-pbar__track">
            <div className="polaris-pbar__fill" style={isIndeterminate ? undefined : { width: `${percentage}%` }} />
          </div>
        </>
      )}
    </RProgressBar>
  );
}

/* ----------------------------------------------------------- ProgressCircle */

// Polaris Spinner is 20px (small) or 44px (large). md sits between at 28px.
const CIRCLE_PX = { sm: 20, md: 28, lg: 44 } as const;
const R = 8.5;
const C = 2 * Math.PI * R;

function ProgressCircle({ value, size = 'md', 'aria-label': ariaLabel }: ProgressCircleProps) {
  const px = CIRCLE_PX[size as keyof typeof CIRCLE_PX] ?? CIRCLE_PX.md;
  return (
    <RProgressBar className="polaris-pcircle" value={value} isIndeterminate={value === undefined} aria-label={ariaLabel ?? 'Loading'}>
      {({ percentage = 0, isIndeterminate }) =>
        isIndeterminate ? (
          <Spinner size={px} />
        ) : (
          <svg viewBox="0 0 20 20" width={px} height={px} fill="none" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <circle cx="10" cy="10" r={R} className="polaris-pcircle__track" />
            <circle
              cx="10"
              cy="10"
              r={R}
              className="polaris-pcircle__arc"
              strokeDasharray={C}
              strokeDashoffset={C * (1 - percentage / 100)}
              transform="rotate(-90 10 10)"
            />
          </svg>
        )
      }
    </RProgressBar>
  );
}

/* ------------------------------------------------------------------- Meter */

// Polaris has no Meter. It is the small ProgressBar with the success / warning / critical tones.
function Meter({ label, value, minValue = 0, maxValue = 100, thresholds, showValue, formatOptions }: MeterProps) {
  const tone =
    thresholds?.critical !== undefined && value >= thresholds.critical
      ? 'critical'
      : thresholds?.warning !== undefined && value >= thresholds.warning
        ? 'warning'
        : thresholds
          ? 'success'
          : 'primary';
  return (
    <RMeter className={cx('polaris-pbar', 'polaris-pbar--small', 'polaris-meter', `polaris-pbar--${tone}`)} value={value} minValue={minValue} maxValue={maxValue} formatOptions={formatOptions}>
      {({ percentage = 0, valueText }) => (
        <>
          <div className="polaris-pbar__head">
            <Label className="polaris-label">{label}</Label>
            {showValue && <span className="polaris-pbar__value">{valueText}</span>}
          </div>
          <div className="polaris-pbar__track">
            <div className="polaris-pbar__fill" style={{ width: `${percentage}%` }} />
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
      <div className="polaris-skel-lines" aria-hidden style={{ width: dim(width) }}>
        {Array.from({ length: lines }, (_, i) => (
          <span key={i} className="polaris-skel polaris-skel--line" style={{ height: dim(height), width: i === lines - 1 && lines > 1 ? '80%' : undefined }} />
        ))}
      </div>
    );
  }
  const circle = shape === 'circle';
  const size = circle ? (dim(width) ?? dim(height) ?? '40px') : undefined;
  return (
    <span
      aria-hidden
      className={cx('polaris-skel', 'polaris-skel--block', circle && 'polaris-skel--circle')}
      style={{ width: circle ? size : (dim(width) ?? '100%'), height: circle ? size : (dim(height) ?? '96px') }}
    />
  );
}

/* -------------------------------------------------------------- EmptyState */

function EmptyState({ icon, title, description, action, size = 'md' }: EmptyStateProps) {
  return (
    <div className={cx('polaris-empty', size === 'sm' && 'polaris-empty--sm')}>
      {icon && <span className="polaris-empty__icon">{icon}</span>}
      <h3 className="polaris-empty__title">{title}</h3>
      {description && <p className="polaris-empty__desc">{description}</p>}
      {action && <div className="polaris-empty__action">{action}</div>}
    </div>
  );
}

export const feedback: Partial<ThemeComponents> = { ToastRegion, Alert, ProgressBar, ProgressCircle, Meter, Skeleton, EmptyState };
