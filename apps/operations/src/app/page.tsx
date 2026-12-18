import { API_PREFIX_V1 } from '@commercex/contracts';
import styles from './page.module.css';

export default function OperationsOverviewPage() {
  return (
    <div className={styles.workspace}>
      <section className={styles.card} aria-labelledby="overview-heading">
        <p className={styles.eyebrow}>Phase 1, Step 1.1 — Operations Shell</p>
        <h1 id="overview-heading" className={styles.heading}>
          Overview
        </h1>
        <p className={styles.text}>
          Welcome to the <strong>CommerceX — Operations Console</strong> application foundation.
          This independent management interface will consume server-enforced RBAC endpoints under{' '}
          <code>{API_PREFIX_V1}/operations</code> in upcoming phases. It is not Salesforce Business
          Manager.
        </p>
      </section>

      <section className={styles.statusCard} aria-labelledby="status-heading">
        <h2 id="status-heading" className={styles.statusHeading}>
          Implementation Status
        </h2>
        <p className={styles.text}>
          Management modules (catalogue, categories, price books, promotions, inventory, orders,
          returns, customer support, RBAC, and audit log inspection) will arrive in later phases. No
          operational data or administrative authentication is wired in Step 1.1.
        </p>
      </section>
    </div>
  );
}
