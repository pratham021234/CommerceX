'use client';

import { Alert, Button, Stack, Surface } from '@commercex/ui';

export interface StorefrontErrorProps {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
}

export default function StorefrontError({ error, reset }: StorefrontErrorProps) {
  return (
    <Surface variant="outlined" padding="lg">
      <Stack gap="md" align="start">
        <Alert tone="danger" title="Unable to Render Page">
          An unexpected error occurred while rendering this storefront view.
          {error.digest ? ` Reference: ${error.digest}.` : ''}
        </Alert>
        <Button variant="primary" onClick={reset}>
          Try Again
        </Button>
      </Stack>
    </Surface>
  );
}
