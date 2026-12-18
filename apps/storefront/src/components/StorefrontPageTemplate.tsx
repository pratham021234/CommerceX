import {
  Badge,
  Container,
  EmptyState,
  PageTitleBar,
  Stack,
  Surface,
  Text,
  resolveBreadcrumbs,
} from '@commercex/ui';
import Link from 'next/link';
import type { ReactNode } from 'react';
import {
  STOREFRONT_BREADCRUMB_RULES,
  STOREFRONT_ROUTES,
  type StorefrontLayoutWidth,
  type StorefrontRouteKey,
} from '../navigation/routes';
import { StorefrontSection } from './StorefrontShell';
import styles from './StorefrontShell.module.css';

function mapWidthToContainerSize(width: StorefrontLayoutWidth): 'sm' | 'md' | 'lg' {
  if (width === 'narrow') {
    return 'sm';
  }
  if (width === 'standard') {
    return 'md';
  }
  return 'lg';
}

export interface StorefrontPlaceholderPageProps {
  readonly routeKey: StorefrontRouteKey;
  readonly pathname?: string;
  readonly dynamicLabels?: Readonly<Record<string, string>>;
  readonly actions?: ReactNode;
  readonly children?: ReactNode;
}

export function StorefrontPlaceholderPage({
  routeKey,
  pathname,
  dynamicLabels,
  actions,
  children,
}: StorefrontPlaceholderPageProps) {
  const route = STOREFRONT_ROUTES[routeKey];
  const resolvedPath = pathname ?? route.pattern;
  const breadcrumbs = resolveBreadcrumbs(resolvedPath, STOREFRONT_BREADCRUMB_RULES, {
    rootLabel: 'Home',
    rootHref: '/',
    dynamicLabels,
  });

  const authBoundaryLabel =
    route.authBoundary === 'customer-authenticated'
      ? 'Future Auth Boundary: Customer Session Required'
      : route.authBoundary === 'guest-only'
        ? 'Future Auth Boundary: Guest Entry'
        : 'Public Route Foundation';

  return (
    <Container size={mapWidthToContainerSize(route.layoutWidth)} className={styles.pageContainer}>
      <Stack gap="lg">
        <PageTitleBar
          title={route.title}
          description={route.description}
          breadcrumbs={breadcrumbs}
          renderBreadcrumbLink={(item, className) => (
            <Link href={item.href ?? '/'} className={className}>
              {item.label}
            </Link>
          )}
          eyebrow={
            <>
              <Badge tone="info" size="sm">
                Route Foundation
              </Badge>
              <Badge tone="neutral" size="sm">
                {authBoundaryLabel}
              </Badge>
            </>
          }
          actions={actions}
        />

        {children ?? (
          <StorefrontSection ariaLabelledBy={`section-${route.key}`}>
            <Surface variant="outlined" padding="lg">
              <Stack gap="sm">
                <EmptyState
                  title={`${route.title} Not Yet Connected`}
                  description={`${route.plannedScope} No commerce workflows, pricing, inventory, or customer records are active on this route yet.`}
                />
                <Text variant="muted" id={`section-${route.key}`}>
                  Route pattern: <code>{route.pattern}</code>
                </Text>
              </Stack>
            </Surface>
          </StorefrontSection>
        )}
      </Stack>
    </Container>
  );
}
