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

const SHELL_READINESS_ROWS = [
  {
    area: 'Operations UI Shell',
    scope: 'Layout, sidebar, topbar, header, toolbar, data workspace',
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
    area: 'Operations API (/api/v1/operations)',
    scope: 'Authentication, RBAC, catalog, pricing, inventory, orders, audit',
    tone: 'neutral' as const,
    status: 'Planned (Future Phases)',
  },
] as const;

export default function OperationsOverviewPage() {
  return (
    <Stack gap="lg">
      <OperationsPageHeader
        title="Overview"
        description={`Operations Console workspace foundation. Future management endpoints will connect under ${API_PREFIX_V1}/operations with server-enforced RBAC.`}
        actions={<StatusIndicator tone="success" label="Console Shell Ready" />}
      />

      <OperationsToolbar
        filters={
          <>
            <Badge tone="info" size="sm">
              Phase 1, Step 1.2
            </Badge>
            <Text variant="muted">Filter bar foundation (no active business filters yet)</Text>
          </>
        }
      />

      <OperationsDataWorkspace>
        <Alert tone="info" title="Management Modules Not Yet Connected">
          Catalogue, pricing, promotions, inventory, order lifecycle, customer lookup, RBAC user
          management, and audit log inspection will be implemented in subsequent phases. This is an
          independent Operations Console—not Salesforce Business Manager.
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
