'use client';

import {
  Badge,
  Inline,
  includeExpandedGroup,
  isRouteActive,
  shouldCloseOnEscape,
  toggleExpandedGroup,
} from '@commercex/ui';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  OPERATIONS_NAV_GROUPS,
  findOperationsGroupForPath,
  getInitialOperationsExpandedGroups,
} from '../navigation/routes';
import styles from './OperationsShell.module.css';

export interface OperationsWorkspaceFrameProps {
  readonly children: ReactNode;
}

export function OperationsWorkspaceFrame({ children }: OperationsWorkspaceFrameProps) {
  const pathname = usePathname() ?? '/';
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<ReadonlyArray<string>>(() =>
    getInitialOperationsExpandedGroups(pathname),
  );
  const [lastPathname, setLastPathname] = useState(pathname);

  const mobileToggleRef = useRef<HTMLButtonElement>(null);

  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setMobileNavOpen(false);
    const owningGroup = findOperationsGroupForPath(pathname);
    if (owningGroup && !expandedGroups.includes(owningGroup)) {
      setExpandedGroups(includeExpandedGroup(expandedGroups, owningGroup));
    }
  }

  useEffect(() => {
    if (!mobileNavOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (shouldCloseOnEscape(event.key)) {
        setMobileNavOpen(false);
        mobileToggleRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileNavOpen]);

  const handleToggleGroup = (groupId: string) => {
    setExpandedGroups((current) => toggleExpandedGroup(current, groupId));
  };

  return (
    <div className={styles.layout}>
      <a className={styles.skipLink} href="#ops-main">
        Skip to workspace
      </a>

      {mobileNavOpen ? (
        <div
          className={styles.drawerBackdrop}
          aria-hidden="true"
          onClick={() => setMobileNavOpen(false)}
        />
      ) : null}

      <aside
        id="ops-sidebar-nav"
        className={`${styles.sidebar} ${mobileNavOpen ? styles.sidebarOpen : ''}`}
        aria-label="Operations navigation"
      >
        <div className={styles.sidebarBrandRow}>
          <Link href="/" className={styles.brandLink} onClick={() => setMobileNavOpen(false)}>
            <span className={styles.brandName}>CommerceX</span>
            <span className={styles.brandRole}>Operations Console</span>
          </Link>
          <button
            type="button"
            className={styles.drawerCloseButton}
            aria-label="Close navigation drawer"
            onClick={() => {
              setMobileNavOpen(false);
              mobileToggleRef.current?.focus();
            }}
          >
            ×
          </button>
        </div>

        <nav aria-label="Operations modules" className={styles.sidebarNav}>
          <ul className={styles.groupList}>
            {OPERATIONS_NAV_GROUPS.map((group) => {
              const isExpanded = expandedGroups.includes(group.id);
              const panelId = `ops-nav-group-${group.id}`;
              return (
                <li key={group.id} className={styles.groupItem}>
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={panelId}
                    className={styles.groupToggle}
                    onClick={() => handleToggleGroup(group.id)}
                  >
                    <span>{group.label}</span>
                    <span aria-hidden="true" className={styles.groupChevron}>
                      {isExpanded ? '▾' : '▸'}
                    </span>
                  </button>

                  {isExpanded ? (
                    <ul id={panelId} className={styles.navList}>
                      {group.items.map((item) => {
                        const active = isRouteActive(pathname, item.href, item.matchMode);
                        return (
                          <li key={item.id} className={styles.navItem}>
                            <Link
                              href={item.href}
                              aria-current={active ? 'page' : undefined}
                              className={active ? styles.navLinkActive : styles.navLink}
                              onClick={() => setMobileNavOpen(false)}
                            >
                              {item.label}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      <div className={styles.contentColumn}>
        <header className={styles.topbar}>
          <Inline gap="sm" align="center">
            <button
              ref={mobileToggleRef}
              type="button"
              className={styles.mobileMenuButton}
              aria-expanded={mobileNavOpen}
              aria-controls="ops-sidebar-nav"
              aria-label={mobileNavOpen ? 'Close navigation sidebar' : 'Open navigation sidebar'}
              onClick={() => setMobileNavOpen((open) => !open)}
            >
              Menu
            </button>
            <span className={styles.topbarTitle}>CommerceX — Operations Console</span>
          </Inline>
          <Inline gap="sm">
            <Badge tone="info" size="sm">
              Independent Console (Not SFCC BM)
            </Badge>
          </Inline>
        </header>

        <main id="ops-main" className={styles.main}>
          {children}
        </main>
      </div>
    </div>
  );
}
