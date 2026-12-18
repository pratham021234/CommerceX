import styles from './status.module.css';

export default function OperationsLoading() {
  return (
    <section className={styles.box} aria-busy="true" aria-live="polite">
      <p className={styles.text}>Loading Operations Console workspace...</p>
    </section>
  );
}
