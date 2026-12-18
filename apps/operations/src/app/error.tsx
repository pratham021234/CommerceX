'use client';

import { Alert, Button, Stack, Surface } from '@commercex/ui';

export interface OperationsErrorProps {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
}

export default function OperationsError({ error, reset }: OperationsErrorProps) {
  return (
    <Surface variant="outlined" padding="lg">
      <Stack gap="md" align="start">
        <Alert tone="danger" title="Unable to Render Workspace">
          An unexpected error occurred while rendering this Operations Console view.
          {error.digest ? ` Reference: ${error.digest}.` : ''}
        </Alert>
        <Button variant="primary" onClick={reset}>
          Reload View
        </Button>
      </Stack>
    </Surface>
  );
}
