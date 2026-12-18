'use client';

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../../utils/class-names';
import styles from './Navigation.module.css';

export interface BreadcrumbItem {
  readonly label: string;
  readonly href?: string;
}

export interface BreadcrumbsProps {
  readonly items: ReadonlyArray<BreadcrumbItem>;
  readonly ariaLabel?: string;
}

export function Breadcrumbs({ items, ariaLabel = 'Breadcrumb' }: BreadcrumbsProps) {
  return (
    <nav aria-label={ariaLabel}>
      <ol className={styles.breadcrumbsList}>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className={styles.breadcrumbItem}>
              {index > 0 ? (
                <span className={styles.breadcrumbSeparator} aria-hidden="true">
                  /
                </span>
              ) : null}
              {isLast || !item.href ? (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className={isLast ? styles.breadcrumbCurrent : styles.breadcrumbLink}
                >
                  {item.label}
                </span>
              ) : (
                <a href={item.href} className={styles.breadcrumbLink}>
                  {item.label}
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export interface TabItem {
  readonly id: string;
  readonly label: string;
  readonly content: ReactNode;
  readonly disabled?: boolean;
}

/**
 * Resolves the next enabled tab index for ArrowLeft, ArrowRight, Home, and End keys.
 */
export function getNextTabIndex(
  items: ReadonlyArray<Pick<TabItem, 'disabled'>>,
  currentIndex: number,
  key: string,
): number | null {
  if (items.length === 0) {
    return null;
  }

  const findEnabled = (start: number, step: 1 | -1): number | null => {
    for (let offset = 0; offset < items.length; offset += 1) {
      const idx = (start + step * offset + items.length) % items.length;
      const item = items[idx];
      if (item && !item.disabled) {
        return idx;
      }
    }
    return null;
  };

  if (key === 'ArrowRight') {
    return findEnabled(currentIndex + 1, 1);
  }
  if (key === 'ArrowLeft') {
    return findEnabled(currentIndex - 1, -1);
  }
  if (key === 'Home') {
    return findEnabled(0, 1);
  }
  if (key === 'End') {
    return findEnabled(items.length - 1, -1);
  }
  return null;
}

export interface TabsProps {
  readonly items: ReadonlyArray<TabItem>;
  readonly activeId?: string;
  readonly defaultActiveId?: string;
  readonly onChange?: (tabId: string) => void;
  readonly ariaLabel: string;
}

export function Tabs({ items, activeId, defaultActiveId, onChange, ariaLabel }: TabsProps) {
  const baseId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const firstEnabledId = items.find((item) => !item.disabled)?.id ?? items[0]?.id ?? '';
  const [internalActiveId, setInternalActiveId] = useState(defaultActiveId ?? firstEnabledId);

  const selectedId = activeId ?? internalActiveId;
  const activeTab = items.find((item) => item.id === selectedId) ?? items[0];

  const selectTab = (tabId: string, focusTab = false, tabIndex?: number) => {
    if (activeId === undefined) {
      setInternalActiveId(tabId);
    }
    onChange?.(tabId);
    if (focusTab && tabIndex !== undefined) {
      tabRefs.current[tabIndex]?.focus();
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    const nextIndex = getNextTabIndex(items, currentIndex, event.key);
    if (nextIndex === null) {
      return;
    }
    const nextTab = items[nextIndex];
    if (!nextTab) {
      return;
    }
    event.preventDefault();
    selectTab(nextTab.id, true, nextIndex);
  };

  return (
    <div>
      <div role="tablist" aria-label={ariaLabel} className={styles.tabsList}>
        {items.map((item, index) => {
          const isSelected = activeTab?.id === item.id;
          const tabHtmlId = `${baseId}-tab-${item.id}`;
          const panelHtmlId = `${baseId}-panel-${item.id}`;
          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={tabHtmlId}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={panelHtmlId}
              tabIndex={isSelected ? 0 : -1}
              disabled={item.disabled}
              className={cx(styles.tabButton, isSelected && styles.tabButtonSelected)}
              onClick={() => selectTab(item.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {activeTab ? (
        <div
          id={`${baseId}-panel-${activeTab.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${activeTab.id}`}
          tabIndex={0}
          className={styles.tabPanel}
        >
          {activeTab.content}
        </div>
      ) : null}
    </div>
  );
}
