import Link from 'next/link';
import styles from './status.module.css';

export default function OperationsNotFound() {
  return (
    <section className={styles.box} aria-labelledby="ops-not-found-heading">
      <h1 id="ops-not-found-heading" className={styles.heading}>
        Operations View Not Found
      </h1>
      <p className={styles.text}>
        The requested Operations Console route does not exist in this foundation shell.
      </p>
      <Link href="/" className={styles.action}>
        Return to Overview
      </Link>
    </section>
  );
}
