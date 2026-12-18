import { Heading, Stack, Surface, Text } from '@commercex/ui';
import Link from 'next/link';

export default function OperationsNotFound() {
  return (
    <Surface variant="outlined" padding="lg">
      <Stack gap="md" align="start">
        <Heading level={1} size="h2">
          Operations View Not Found
        </Heading>
        <Text variant="muted">
          The requested Operations Console route does not exist in this foundation shell.
        </Text>
        <Link href="/">Return to Overview</Link>
      </Stack>
    </Surface>
  );
}
