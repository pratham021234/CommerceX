'use client';

import styles from './status.module.css';

export interface OperationsErrorProps {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
}

export default function OperationsError({ error, reset }: OperationsErrorProps) {
  return (
    <section className={styles.box} role="alert" aria-labelledby="ops-error-heading">
      <h1 id="ops-error-heading" className={styles.heading}>
        Unable to Render Workspace
      </h1>
      <p className={styles.text}>
        An unexpected error occurred while rendering this Operations Console view.
        {error.digest ? ` Reference: ${error.digest}.` : ''}
      </p>
      <button type="button" onClick={reset} className={styles.button}>
        Reload View
      </button>
    </section>
  );
}
