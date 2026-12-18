'use client';

import styles from './status.module.css';

export interface StorefrontErrorProps {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
}

export default function StorefrontError({ error, reset }: StorefrontErrorProps) {
  return (
    <section className={styles.box} role="alert" aria-labelledby="error-heading">
      <h1 id="error-heading" className={styles.heading}>
        Unable to Render Page
      </h1>
      <p className={styles.text}>
        An unexpected error occurred while rendering this storefront view.
        {error.digest ? ` Reference: ${error.digest}.` : ''}
      </p>
      <button type="button" onClick={reset} className={styles.button}>
        Try Again
      </button>
    </section>
  );
}
