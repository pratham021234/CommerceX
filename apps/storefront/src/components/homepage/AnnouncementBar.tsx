'use client';

import { Container } from '@commercex/ui';
import Link from 'next/link';
import { useState } from 'react';
import { HOMEPAGE_ANNOUNCEMENT, type HomepageAnnouncement } from '../../data/homepage';
import styles from '../StorefrontShell.module.css';

export interface AnnouncementBarProps {
  readonly announcement?: HomepageAnnouncement;
}

export function AnnouncementBar({ announcement = HOMEPAGE_ANNOUNCEMENT }: AnnouncementBarProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) {
    return null;
  }

  return (
    <div className={styles.announcementBar} role="region" aria-label="Storefront notice">
      <Container size="lg" className={styles.announcementInner}>
        <div className={styles.announcementCopy}>
          <span className={styles.announcementBadge}>{announcement.badge}</span>
          <p className={styles.announcementText}>
            {announcement.message}{' '}
            <Link href={announcement.linkHref} className={styles.announcementLink}>
              {announcement.linkLabel}
            </Link>
          </p>
        </div>
        <button
          type="button"
          className={styles.announcementDismiss}
          aria-label="Dismiss announcement"
          onClick={() => setDismissed(true)}
        >
          ×
        </button>
      </Container>
    </div>
  );
}
