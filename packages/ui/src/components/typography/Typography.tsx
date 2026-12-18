import type { HTMLAttributes, LabelHTMLAttributes, ReactNode } from 'react';
import { cx } from '../../utils/class-names';
import styles from './Typography.module.css';

export type HeadingLevel = 1 | 2 | 3 | 4;
export type HeadingSize = 'display' | 'h1' | 'h2' | 'h3' | 'h4';

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  readonly level?: HeadingLevel;
  readonly size?: HeadingSize;
  readonly children: ReactNode;
}

const HEADING_TAGS = {
  1: 'h1',
  2: 'h2',
  3: 'h3',
  4: 'h4',
} as const;

export function Heading({ level = 2, size, className, children, ...rest }: HeadingProps) {
  const Tag = HEADING_TAGS[level];
  const resolvedSize: HeadingSize = size ?? `h${level}`;
  return (
    <Tag className={cx(styles.heading, styles[`size-${resolvedSize}`], className)} {...rest}>
      {children}
    </Tag>
  );
}

export type TextVariant = 'body' | 'body-lg' | 'sm' | 'muted' | 'mono';

export interface TextProps extends HTMLAttributes<HTMLElement> {
  readonly as?: 'p' | 'span' | 'div' | 'code';
  readonly variant?: TextVariant;
  readonly children: ReactNode;
}

export function Text({
  as: Component = 'p',
  variant = 'body',
  className,
  children,
  ...rest
}: TextProps) {
  return (
    <Component className={cx(styles.text, styles[`variant-${variant}`], className)} {...rest}>
      {children}
    </Component>
  );
}

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  readonly required?: boolean;
  readonly disabled?: boolean;
  readonly children: ReactNode;
}

export function Label({
  required = false,
  disabled = false,
  className,
  children,
  ...rest
}: LabelProps) {
  return (
    <label className={cx(styles.label, disabled && styles.labelDisabled, className)} {...rest}>
      <span>{children}</span>
      {required ? (
        <span className={styles.requiredMark} aria-hidden="true">
          *
        </span>
      ) : null}
    </label>
  );
}
