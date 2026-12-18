import { API_PREFIX_V1 } from '@commercex/contracts';
import {
  Alert,
  Badge,
  Stack,
  StatusIndicator,
  Surface,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  Text,
} from '@commercex/ui';
import {
  OperationsDataWorkspace,
  OperationsPageHeader,
  OperationsToolbar,
} from '../components/OperationsShell';
import { OPERATIONS_ROUTES, createOperationsMetadata } from '../navigation/routes';

export const metadata = createOperationsMetadata('home');

const SHELL_READINESS_ROWS = [
  {
    area: 'Operations UI Shell',
    scope: 'Collapsible sidebar groups, mobile drawer, topbar, breadcrumbs, workspace',
    tone: 'success' as const,
    status: 'Foundation Ready',
  },
  {
    area: 'Design System (@commercex/ui)',
    scope: 'Operations theme tokens & accessible primitives',
    tone: 'success' as const,
    status: 'Connected',
  },
  {
    area: 'Route Architecture',
    scope: `${String(Object.keys(OPERATIONS_ROUTES).length)} centralized Operations routes wired`,
    tone: 'success' as const,
    status: 'Foundation Ready',
  },
  {
    area: 'Operations API (/api/v1/operations)',
    scope: 'Authentication, RBAC, catalog, pricing, inventory, orders, audit',
    tone: 'neutral' as const,
    status: 'Planned (Future Phases)',
  },
] as const;

export default function OperationsWorkspacePage() {
  return (
    <Stack gap="lg">
      <OperationsPageHeader
        title={OPERATIONS_ROUTES.home.title}
        description={`Operations Console workspace foundation. Future management endpoints will connect under ${API_PREFIX_V1}/operations with server-enforced RBAC.`}
        breadcrumbs={[{ label: 'Workspace' }]}
        actions={<StatusIndicator tone="success" label="Navigation Foundation Ready" />}
      />

      <OperationsToolbar
        filters={
          <>
            <Badge tone="info" size="sm">
              Phase 1, Step 1.3
            </Badge>
            <Text variant="muted">Filter bar foundation (no active business filters yet)</Text>
          </>
        }
      />

      <OperationsDataWorkspace>
        <Alert tone="info" title="Management Modules Not Yet Connected">
          Catalogue, pricing, promotions, inventory, order lifecycle, customer lookup, RBAC user
          management, and audit log routes are scaffolded cleanly. No management records are active
          yet. This is an independent Operations Console—not Salesforce Business Manager.
        </Alert>

        <Surface variant="default" padding="none">
          <Table caption="Operations Console Foundation Status">
            <TableHead>
              <TableRow>
                <TableHeaderCell>Foundation Area</TableHeaderCell>
                <TableHeaderCell>Scope</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {SHELL_READINESS_ROWS.map((row) => (
                <TableRow key={row.area}>
                  <TableCell>{row.area}</TableCell>
                  <TableCell>{row.scope}</TableCell>
                  <TableCell>
                    <StatusIndicator tone={row.tone} label={row.status} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Surface>
      </OperationsDataWorkspace>
    </Stack>
  );
}
