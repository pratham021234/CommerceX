'use client';

import type { HTMLAttributes, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from 'react';
import { cx } from '../../utils/class-names';
import styles from './Data.module.css';

export interface TableProps extends HTMLAttributes<HTMLTableElement> {
  readonly caption?: string;
  readonly children: ReactNode;
}

export function Table({ caption, className, children, ...rest }: TableProps) {
  return (
    <div className={styles.tableWrapper}>
      <table className={cx(styles.table, className)} {...rest}>
        {caption ? <caption className={styles.caption}>{caption}</caption> : null}
        {children}
      </table>
    </div>
  );
}

export function TableHead({
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <thead className={cx(styles.thead, className)} {...rest}>
      {children}
    </thead>
  );
}

export function TableBody({
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <tbody className={className} {...rest}>
      {children}
    </tbody>
  );
}

export function TableRow({ className, children, ...rest }: HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr className={cx(styles.tr, className)} {...rest}>
      {children}
    </tr>
  );
}

export interface TableHeaderCellProps extends Omit<
  ThHTMLAttributes<HTMLTableCellElement>,
  'align'
> {
  readonly align?: 'start' | 'end';
  readonly children: ReactNode;
}

export function TableHeaderCell({
  scope = 'col',
  align = 'start',
  className,
  children,
  ...rest
}: TableHeaderCellProps) {
  return (
    <th
      scope={scope}
      className={cx(styles.th, align === 'end' && styles.alignEnd, className)}
      {...rest}
    >
      {children}
    </th>
  );
}

export interface TableCellProps extends Omit<TdHTMLAttributes<HTMLTableCellElement>, 'align'> {
  readonly align?: 'start' | 'end';
  readonly children: ReactNode;
}

export function TableCell({ align = 'start', className, children, ...rest }: TableCellProps) {
  return (
    <td className={cx(styles.td, align === 'end' && styles.alignEnd, className)} {...rest}>
      {children}
    </td>
  );
}

/**
 * Generates deterministic 1-indexed page numbers with ellipsis markers ('...') for Pagination.
 */
export function buildPaginationPages(
  currentPage: number,
  totalPages: number,
): ReadonlyArray<number | 'ellipsis'> {
  if (totalPages <= 0) {
    return [];
  }
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages: Array<number | 'ellipsis'> = [1];
  const windowStart = Math.max(2, currentPage - 1);
  const windowEnd = Math.min(totalPages - 1, currentPage + 1);

  if (windowStart > 2) {
    pages.push('ellipsis');
  }
  for (let page = windowStart; page <= windowEnd; page += 1) {
    pages.push(page);
  }
  if (windowEnd < totalPages - 1) {
    pages.push('ellipsis');
  }
  pages.push(totalPages);

  return pages;
}

export interface PaginationProps {
  readonly currentPage: number;
  readonly totalPages: number;
  readonly onPageChange: (page: number) => void;
  readonly ariaLabel?: string;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  ariaLabel = 'Pagination',
}: PaginationProps) {
  const safeTotal = Math.max(1, totalPages);
  const safeCurrent = Math.min(Math.max(1, currentPage), safeTotal);
  const pages = buildPaginationPages(safeCurrent, safeTotal);

  return (
    <nav aria-label={ariaLabel} className={styles.paginationNav}>
      <ul className={styles.paginationList}>
        <li>
          <button
            type="button"
            className={styles.pageButton}
            disabled={safeCurrent <= 1}
            onClick={() => onPageChange(safeCurrent - 1)}
          >
            Previous
          </button>
        </li>
        {pages.map((entry, index) =>
          entry === 'ellipsis' ? (
            <li key={`ellipsis-${index}`} aria-hidden="true">
              <span className={styles.pageButton}>…</span>
            </li>
          ) : (
            <li key={entry}>
              <button
                type="button"
                aria-current={entry === safeCurrent ? 'page' : undefined}
                aria-label={`Page ${entry}`}
                className={cx(styles.pageButton, entry === safeCurrent && styles.pageButtonCurrent)}
                onClick={() => onPageChange(entry)}
              >
                {entry}
              </button>
            </li>
          ),
        )}
        <li>
          <button
            type="button"
            className={styles.pageButton}
            disabled={safeCurrent >= safeTotal}
            onClick={() => onPageChange(safeCurrent + 1)}
          >
            Next
          </button>
        </li>
      </ul>
    </nav>
  );
}
