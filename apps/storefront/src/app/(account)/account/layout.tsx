import type { ReactNode } from 'react';
import { StorefrontAccountNav } from '../../../components/StorefrontAccountNav';
import styles from '../../../components/StorefrontShell.module.css';

export interface AccountLayoutProps {
  readonly children: ReactNode;
}

export default function AccountLayout({ children }: AccountLayoutProps) {
  return (
    <div className={styles.accountLayout}>
      <StorefrontAccountNav />
      <div className={styles.accountContent}>{children}</div>
    </div>
  );
}
