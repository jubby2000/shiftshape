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
import { BlockSpinner, cx } from '../lib/parts';
import { toneIcon } from '../lib/feedback-tone';

// Brutal: ToastRegion, Alert, ProgressBar, ProgressCircle, Meter, Skeleton, EmptyState.
// Styles for this group live in ../styles/feedback.css.

/* ------------------------------------------------------------- ToastRegion */

function ToastRegion({ placement = 'bottom end' }: ToastRegionProps) {
  // View-transition class: picks the stepped slide direction in feedback.css.
  const dir = placement.endsWith('end') ? 'end' : placement.startsWith('top') ? 'top' : 'bottom';
  return (
    <RToastRegion queue={toastQueue} className={cx('brutal-toasts', `brutal-toasts--${placement.replace(' ', '-')}`)}>
      {({ toast }) => {
        const c = toast.content;
        const tone = c.tone ?? 'neutral';
        return (
          <RToast
            toast={toast}
            className={cx('brutal-toast', `brutal-tone--${tone}`)}
            style={{ viewTransitionName: toast.key, viewTransitionClass: `brutal-vt brutal-vt-${dir}` } as CSSProperties}
          >
            <span className="brutal-toast__bar" aria-hidden />
            <ToastContent className="brutal-toast__body">
              <Text slot="title" className="brutal-toast__title">
                {c.title}
              </Text>
              {c.description && (
                <Text slot="description" className="brutal-toast__desc">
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
            <RButton slot="close" className="brutal-toast__close" aria-label="Dismiss">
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
    <div
      className={cx('brutal-alert', `brutal-tone--${tone}`)}
      role={tone === 'critical' || tone === 'warning' ? 'alert' : 'status'}
    >
      <span className="brutal-alert__icon" aria-hidden>
        <Icon name={toneIcon[tone]} size={26} />
      </span>
      <div className="brutal-alert__body">
        {title && <div className="brutal-alert__title">{title}</div>}
        {children && <div className="brutal-alert__text">{children}</div>}
      </div>
      {action && (
        <Button size="sm" variant="outline" onPress={action.onPress}>
          {action.label}
        </Button>
      )}
      {onDismiss && (
        <RButton className="brutal-alert__close" aria-label="Dismiss" onPress={onDismiss}>
          <Icon name="close" size={16} />
        </RButton>
      )}
    </div>
  );
}

/* ------------------------------------------------------------- ProgressBar */

// shortcut: 10 fixed segments drawn as an overlay, the fill itself stays exact. Fine for a display bar.
function ProgressBar({ label, value, showValue, 'aria-label': ariaLabel }: ProgressBarProps) {
  return (
    <RProgressBar
      className="brutal-pbar"
      value={value}
      isIndeterminate={value === undefined}
      aria-label={label ? undefined : (ariaLabel ?? 'Progress')}
    >
      {({ percentage, valueText, isIndeterminate }) => (
        <>
          {(label || showValue) && (
            <div className="brutal-pbar__head">
              {label && <Label className="brutal-label">{label}</Label>}
              {showValue && !isIndeterminate && <span className="brutal-pbar__value">{valueText}</span>}
            </div>
          )}
          <div className="brutal-pbar__track">
            <div className="brutal-pbar__fill" style={isIndeterminate ? undefined : { width: `${percentage}%` }} />
          </div>
        </>
      )}
    </RProgressBar>
  );
}

/* ----------------------------------------------------------- ProgressCircle */

const SEGMENTS = 12;
const arc = (cx0: number, r: number, from: number, to: number) => {
  const p = (deg: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return `${(cx0 + r * Math.cos(a)).toFixed(2)} ${(cx0 + r * Math.sin(a)).toFixed(2)}`;
  };
  return `M${p(from)} A${r} ${r} 0 0 1 ${p(to)}`;
};

function ProgressCircle({ value, size = 'md', 'aria-label': ariaLabel }: ProgressCircleProps) {
  return (
    <RProgressBar className={cx('brutal-pcircle', `brutal-pcircle--${size}`)} value={value} isIndeterminate={value === undefined} aria-label={ariaLabel ?? 'Loading'}>
      {({ percentage = 0, isIndeterminate }) => {
        if (isIndeterminate) return <BlockSpinner />;
        const lit = percentage > 0 ? Math.max(1, Math.round((percentage / 100) * SEGMENTS)) : 0;
        const segs = Array.from({ length: SEGMENTS }, (_, i) => i);
        return (
          <>
            <svg viewBox="0 0 48 48" aria-hidden>
              {segs.map((i) => (
                <path key={`o${i}`} className="brutal-pcircle__edge" d={arc(24, 18.5, i * 30 + 2.5, i * 30 + 27.5)} />
              ))}
              {segs.map((i) => (
                <path
                  key={`f${i}`}
                  className={cx('brutal-pcircle__seg', i < lit && 'brutal-pcircle__seg--lit')}
                  d={arc(24, 18.5, i * 30 + 7, i * 30 + 23)}
                />
              ))}
            </svg>
            <span className="brutal-pcircle__text">{Math.round(percentage)}</span>
          </>
        );
      }}
    </RProgressBar>
  );
}

/* ------------------------------------------------------------------- Meter */

const METER_BLOCKS = 20;

function Meter({ label, value, minValue = 0, maxValue = 100, thresholds, showValue, formatOptions }: MeterProps) {
  const toneAt = (v: number) =>
    thresholds?.critical !== undefined && v >= thresholds.critical
      ? 'critical'
      : thresholds?.warning !== undefined && v >= thresholds.warning
        ? 'warning'
        : thresholds
          ? 'positive'
          : 'accent';
  return (
    <RMeter className="brutal-meter" value={value} minValue={minValue} maxValue={maxValue} formatOptions={formatOptions}>
      {({ percentage = 0, valueText }) => {
        const lit = percentage > 0 ? Math.max(1, Math.round((percentage / 100) * METER_BLOCKS)) : 0;
        return (
          <>
            <div className="brutal-meter__head">
              <Label className="brutal-label">{label}</Label>
              {showValue && <span className={cx('brutal-meter__value', `brutal-tone--${toneAt(value)}`)}>{valueText}</span>}
            </div>
            <div className="brutal-meter__track">
              {Array.from({ length: METER_BLOCKS }, (_, i) => (
                <i
                  key={i}
                  className={cx('brutal-meter__block', i < lit && `brutal-meter__block--lit brutal-tone--${toneAt(minValue + ((i + 1) / METER_BLOCKS) * (maxValue - minValue))}`)}
                />
              ))}
            </div>
          </>
        );
      }}
    </RMeter>
  );
}

/* ---------------------------------------------------------------- Skeleton */

const dim = (v?: number | string) => (typeof v === 'number' ? `${v}px` : v);

function Skeleton({ shape = 'text', lines = 3, width, height }: SkeletonProps) {
  if (shape === 'text') {
    return (
      <div className="brutal-skel-lines" aria-hidden style={{ width: dim(width) }}>
        {Array.from({ length: lines }, (_, i) => (
          <span
            key={i}
            className="brutal-skel"
            style={{ height: dim(height), width: i === lines - 1 && lines > 1 ? '60%' : undefined }}
          />
        ))}
      </div>
    );
  }
  const circle = shape === 'circle';
  const size = circle ? (dim(width) ?? dim(height) ?? '48px') : undefined;
  return (
    <span
      aria-hidden
      className={cx('brutal-skel', 'brutal-skel--block', circle && 'brutal-skel--circle')}
      style={{ width: circle ? size : (dim(width) ?? '100%'), height: circle ? size : (dim(height) ?? '96px') }}
    />
  );
}

/* -------------------------------------------------------------- EmptyState */

function EmptyState({ icon, title, description, action, size = 'md' }: EmptyStateProps) {
  return (
    <div className={cx('brutal-empty', size === 'sm' && 'brutal-empty--sm')}>
      {icon && <span className="brutal-empty__icon">{icon}</span>}
      <h3 className="brutal-empty__title">{title}</h3>
      {description && <p className="brutal-empty__desc">{description}</p>}
      {action && <div className="brutal-empty__action">{action}</div>}
    </div>
  );
}

export const feedback: Partial<ThemeComponents> = { ToastRegion, Alert, ProgressBar, ProgressCircle, Meter, Skeleton, EmptyState };
