import { Heading, Stack, Surface, Text } from '@commercex/ui';
import Link from 'next/link';

export default function StorefrontNotFound() {
  return (
    <Surface variant="outlined" padding="lg">
      <Stack gap="md" align="start">
        <Heading level={1} size="h2">
          Page Not Found
        </Heading>
        <Text variant="muted">
          The requested storefront page does not exist in this foundation shell.
        </Text>
        <Link href="/">Return to Storefront Home</Link>
      </Stack>
    </Surface>
  );
}
