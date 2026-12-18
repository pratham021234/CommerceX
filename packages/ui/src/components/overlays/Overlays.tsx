'use client';

import {
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import { cx } from '../../utils/class-names';
import { IconButton } from '../actions/Actions';
import styles from './Overlays.module.css';

export type DialogSize = 'sm' | 'md' | 'lg';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

/**
 * Computes the next focusable element index when trapping Tab/Shift+Tab inside a dialog.
 */
export function getNextFocusTrapIndex(
  currentIndex: number,
  totalFocusable: number,
  shiftKey: boolean,
): number {
  if (totalFocusable <= 0) {
    return -1;
  }
  if (shiftKey) {
    return currentIndex <= 0 ? totalFocusable - 1 : currentIndex - 1;
  }
  return currentIndex >= totalFocusable - 1 || currentIndex < 0 ? 0 : currentIndex + 1;
}

export interface DialogProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly title: string;
  readonly description?: string;
  readonly size?: DialogSize;
  readonly children: ReactNode;
  readonly footer?: ReactNode;
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  size = 'md',
  children,
  footer,
}: DialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const container = dialogRef.current;
    if (container) {
      const focusables = container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
      const first = focusables[0];
      if (first) {
        first.focus();
      } else {
        container.focus();
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        );
        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }
        const active = document.activeElement;
        const currentIndex = active instanceof HTMLElement ? focusables.indexOf(active) : -1;
        const nextIndex = getNextFocusTrapIndex(currentIndex, focusables.length, event.shiftKey);
        const target = focusables[nextIndex];
        if (target) {
          event.preventDefault();
          target.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (previousFocusRef.current && previousFocusRef.current.isConnected) {
        previousFocusRef.current.focus();
      }
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div
      className={styles.backdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={cx(styles.dialog, styles[`size-${size}`])}
      >
        <div className={styles.dialogHeader}>
          <div>
            <h2 id={titleId} className={styles.dialogTitle}>
              {title}
            </h2>
            {description ? (
              <p id={descriptionId} className={styles.dialogDescription}>
                {description}
              </p>
            ) : null}
          </div>
          <IconButton aria-label="Close dialog" variant="ghost" size="sm" onClick={onClose}>
            ×
          </IconButton>
        </div>
        <div className={styles.dialogBody}>{children}</div>
        {footer ? <div className={styles.dialogFooter}>{footer}</div> : null}
      </div>
    </div>
  );
}

export interface TooltipProps {
  readonly content: string;
  readonly children: ReactElement<{ readonly 'aria-describedby'?: string }>;
}

/**
 * Accessible tooltip that attaches aria-describedby to its focusable child and closes on Escape.
 */
export function Tooltip({ content, children }: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const tooltipId = useId();

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLSpanElement>) => {
    if (event.key === 'Escape' && visible) {
      setVisible(false);
    }
  };

  const trigger = isValidElement(children)
    ? cloneElement(children, {
        'aria-describedby': visible ? tooltipId : undefined,
      })
    : children;

  return (
    <span
      className={styles.tooltipWrap}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
      onKeyDown={handleKeyDown}
    >
      {trigger}
      {visible ? (
        <span id={tooltipId} role="tooltip" className={styles.tooltipBubble}>
          {content}
        </span>
      ) : null}
    </span>
  );
}
