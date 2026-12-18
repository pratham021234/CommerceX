import {
  Alert,
  Badge,
  EmptyState,
  Stack,
  StatusIndicator,
  Surface,
  Text,
  resolveBreadcrumbs,
} from '@commercex/ui';
import type { ReactNode } from 'react';
import {
  OPERATIONS_BREADCRUMB_RULES,
  OPERATIONS_ROUTES,
  type OperationsRouteKey,
} from '../navigation/routes';
import {
  OperationsDataWorkspace,
  OperationsPageHeader,
  OperationsToolbar,
} from './OperationsShell';

export interface OperationsPlaceholderPageProps {
  readonly routeKey: OperationsRouteKey;
  readonly pathname?: string;
  readonly dynamicLabels?: Readonly<Record<string, string>>;
  readonly actions?: ReactNode;
  readonly secondaryPanel?: ReactNode;
  readonly children?: ReactNode;
}

export function OperationsPlaceholderPage({
  routeKey,
  pathname,
  dynamicLabels,
  actions,
  secondaryPanel,
  children,
}: OperationsPlaceholderPageProps) {
  const route = OPERATIONS_ROUTES[routeKey];
  const resolvedPath = pathname ?? route.pattern;
  const breadcrumbs = resolveBreadcrumbs(resolvedPath, OPERATIONS_BREADCRUMB_RULES, {
    rootLabel: 'Workspace',
    rootHref: '/',
    dynamicLabels,
  });

  return (
    <Stack gap="lg">
      <OperationsPageHeader
        title={route.title}
        description={route.description}
        breadcrumbs={breadcrumbs}
        eyebrow={
          <Badge tone="neutral" size="sm">
            Future RBAC Scope: {route.futurePermission}
          </Badge>
        }
        actions={actions ?? <StatusIndicator tone="neutral" label="Route Foundation Ready" />}
      />

      <OperationsToolbar
        filters={
          <>
            <Badge tone="info" size="sm">
              Phase 1, Step 1.3
            </Badge>
            <Text variant="muted">
              Route Pattern: <code>{route.pattern}</code>
            </Text>
          </>
        }
      />

      <OperationsDataWorkspace secondaryPanel={secondaryPanel}>
        {children ?? (
          <>
            <Alert tone="info" title={`${route.title} Module Not Yet Connected`}>
              {route.plannedScope} This route establishes layout and navigation structure only—no
              management data, mutations, or Salesforce Business Manager connections exist.
            </Alert>
            <Surface variant="outlined" padding="lg">
              <EmptyState
                title={`No Active Data on ${route.title}`}
                description="API integration, RBAC policy checks, and data tables will be wired in upcoming phases."
              />
            </Surface>
          </>
        )}
      </OperationsDataWorkspace>
    </Stack>
  );
}
