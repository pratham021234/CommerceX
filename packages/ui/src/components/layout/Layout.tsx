import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../utils/class-names';
import styles from './Layout.module.css';

export type SpaceScale = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type AlignValue = 'start' | 'center' | 'end' | 'stretch';
export type JustifyValue = 'start' | 'center' | 'end' | 'between';
export type ContainerSize = 'sm' | 'md' | 'lg' | 'xl';
export type SurfaceVariant = 'default' | 'elevated' | 'outlined';
export type SurfacePadding = 'none' | 'sm' | 'md' | 'lg';

export interface StackProps extends HTMLAttributes<HTMLElement> {
  readonly as?: 'div' | 'section' | 'article' | 'aside' | 'nav' | 'ul' | 'ol';
  readonly gap?: SpaceScale;
  readonly align?: AlignValue;
  readonly children: ReactNode;
}

export function Stack({
  as: Component = 'div',
  gap = 'md',
  align = 'stretch',
  className,
  children,
  ...rest
}: StackProps) {
  return (
    <Component
      className={cx(styles.stack, styles[`gap-${gap}`], styles[`align-${align}`], className)}
      {...rest}
    >
      {children}
    </Component>
  );
}

export interface InlineProps extends HTMLAttributes<HTMLElement> {
  readonly as?: 'div' | 'section' | 'nav' | 'ul';
  readonly gap?: SpaceScale;
  readonly align?: AlignValue;
  readonly justify?: JustifyValue;
  readonly wrap?: boolean;
  readonly children: ReactNode;
}

export function Inline({
  as: Component = 'div',
  gap = 'sm',
  align = 'center',
  justify = 'start',
  wrap = true,
  className,
  children,
  ...rest
}: InlineProps) {
  return (
    <Component
      className={cx(
        styles.inline,
        wrap && styles.inlineWrap,
        styles[`gap-${gap}`],
        styles[`align-${align}`],
        styles[`justify-${justify}`],
        className,
      )}
      {...rest}
    >
      {children}
    </Component>
  );
}

export interface ContainerProps extends HTMLAttributes<HTMLElement> {
  readonly as?: 'div' | 'section' | 'main';
  readonly size?: ContainerSize;
  readonly children: ReactNode;
}

export function Container({
  as: Component = 'div',
  size = 'lg',
  className,
  children,
  ...rest
}: ContainerProps) {
  return (
    <Component className={cx(styles.container, styles[`container-${size}`], className)} {...rest}>
      {children}
    </Component>
  );
}

export interface DividerProps extends HTMLAttributes<HTMLHRElement> {
  readonly orientation?: 'horizontal' | 'vertical';
  readonly decorative?: boolean;
}

export function Divider({
  orientation = 'horizontal',
  decorative = true,
  className,
  ...rest
}: DividerProps) {
  return (
    <hr
      aria-orientation={orientation === 'vertical' ? 'vertical' : undefined}
      aria-hidden={decorative ? true : undefined}
      className={cx(
        orientation === 'vertical' ? styles.dividerVertical : styles.dividerHorizontal,
        className,
      )}
      {...rest}
    />
  );
}

export interface SurfaceProps extends HTMLAttributes<HTMLElement> {
  readonly as?: 'div' | 'section' | 'article' | 'aside';
  readonly variant?: SurfaceVariant;
  readonly padding?: SurfacePadding;
  readonly children: ReactNode;
}

export function Surface({
  as: Component = 'div',
  variant = 'default',
  padding = 'md',
  className,
  children,
  ...rest
}: SurfaceProps) {
  return (
    <Component
      className={cx(
        styles.surface,
        styles[`surface-${variant}`],
        styles[`pad-${padding}`],
        className,
      )}
      {...rest}
    >
      {children}
    </Component>
  );
}
