import { API_PREFIX_V1 } from '@commercex/contracts';
import styles from './page.module.css';

export default function StorefrontHomePage() {
  return (
    <div className={styles.container}>
      <section className={styles.hero} aria-labelledby="storefront-heading">
        <p className={styles.eyebrow}>Phase 1, Step 1.1 — Foundation Shell</p>
        <h1 id="storefront-heading" className={styles.heading}>
          CommerceX — Customer Storefront
        </h1>
        <p className={styles.lead}>
          This Next.js App Router application serves as the independent customer-facing storefront
          foundation for CommerceX. It communicates with the CommerceX backend API over{' '}
          <code>{API_PREFIX_V1}</code> in upcoming phases without direct database access.
        </p>
      </section>

      <section className={styles.panel} aria-labelledby="planned-features-heading">
        <h2 id="planned-features-heading" className={styles.panelHeading}>
          Planned Commerce Capabilities
        </h2>
        <p className={styles.panelBody}>
          Customer-facing commerce modules—including catalogue discovery, product detail views,
          search, cart, customer authentication, and checkout—will be implemented in subsequent
          development phases.
        </p>
      </section>
    </div>
  );
}
