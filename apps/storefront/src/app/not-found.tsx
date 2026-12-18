import Link from 'next/link';
import styles from './status.module.css';

export default function StorefrontNotFound() {
  return (
    <section className={styles.box} aria-labelledby="not-found-heading">
      <h1 id="not-found-heading" className={styles.heading}>
        Page Not Found
      </h1>
      <p className={styles.text}>
        The requested storefront page does not exist in this foundation shell.
      </p>
      <Link href="/" className={styles.action}>
        Return to Storefront Home
      </Link>
    </section>
  );
}
