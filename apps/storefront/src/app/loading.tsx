import styles from './status.module.css';

export default function StorefrontLoading() {
  return (
    <section className={styles.box} aria-busy="true" aria-live="polite">
      <p className={styles.text}>Loading storefront view...</p>
    </section>
  );
}
