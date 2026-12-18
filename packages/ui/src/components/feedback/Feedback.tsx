import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../utils/class-names';
import styles from './Feedback.module.css';

export type FeedbackTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
export type BadgeSize = 'sm' | 'md';

const STATUS_GLYPHS: Record<FeedbackTone, string> = {
  neutral: '•',
  info: 'i',
  success: '✓',
  warning: '!',
  danger: '×',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  readonly tone?: FeedbackTone;
  readonly size?: BadgeSize;
  readonly children: ReactNode;
}

export function Badge({ tone = 'neutral', size = 'md', className, children, ...rest }: BadgeProps) {
  return (
    <span
      className={cx(styles.badge, styles[`tone-${tone}`], styles[`badge-${size}`], className)}
      {...rest}
    >
      {children}
    </span>
  );
}

export interface StatusIndicatorProps extends HTMLAttributes<HTMLSpanElement> {
  readonly tone?: FeedbackTone;
  readonly label: string;
}

/**
 * Renders status with both semantic color tokens and a non-color glyph + visible text label.
 */
export function StatusIndicator({
  tone = 'neutral',
  label,
  className,
  ...rest
}: StatusIndicatorProps) {
  return (
    <span className={cx(styles.statusIndicator, className)} {...rest}>
      <span className={cx(styles.statusGlyph, styles[`tone-${tone}`])} aria-hidden="true">
        {STATUS_GLYPHS[tone]}
      </span>
      <span>{label}</span>
    </span>
  );
}

export type AlertTone = Exclude<FeedbackTone, 'neutral'>;

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  readonly tone?: AlertTone;
  readonly title?: string;
  readonly children: ReactNode;
}

export function Alert({ tone = 'info', title, className, children, ...rest }: AlertProps) {
  const role = tone === 'danger' || tone === 'warning' ? 'alert' : 'status';

  return (
    <div role={role} className={cx(styles.alert, styles[`tone-${tone}`], className)} {...rest}>
      <span className={styles.alertGlyph} aria-hidden="true">
        [{STATUS_GLYPHS[tone]}]
      </span>
      <div className={styles.alertContent}>
        {title ? <p className={styles.alertTitle}>{title}</p> : null}
        <div className={styles.alertBody}>{children}</div>
      </div>
    </div>
  );
}

export type SpinnerSize = 'sm' | 'md' | 'lg';

export interface SpinnerProps {
  readonly size?: SpinnerSize;
  readonly label?: string;
}

export function Spinner({ size = 'md', label = 'Loading' }: SpinnerProps) {
  return (
    <span role="status" className={styles.spinnerWrap}>
      <span className={cx(styles.spinner, styles[`spin-${size}`])} aria-hidden="true" />
      <span className={styles.srOnly}>{label}</span>
    </span>
  );
}

export type SkeletonVariant = 'text' | 'rect' | 'circle';

export interface SkeletonProps {
  readonly variant?: SkeletonVariant;
  readonly width?: string;
  readonly height?: string;
  readonly className?: string;
}

export function Skeleton({ variant = 'text', width, height, className }: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      className={cx(styles.skeleton, styles[`skeleton-${variant}`], className)}
      style={width || height ? { width, height } : undefined}
    />
  );
}

export interface EmptyStateProps {
  readonly title: string;
  readonly description?: string;
  readonly icon?: ReactNode;
  readonly action?: ReactNode;
}

export function EmptyState({ title, description, icon, action }: EmptyStateProps) {
  return (
    <section className={styles.emptyState}>
      {icon ? <div aria-hidden="true">{icon}</div> : null}
      <h3 className={styles.emptyTitle}>{title}</h3>
      {description ? <p className={styles.emptyDescription}>{description}</p> : null}
      {action ? <div>{action}</div> : null}
    </section>
  );
}
