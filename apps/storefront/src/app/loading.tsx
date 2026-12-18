import { Inline, Spinner, Surface, Text } from '@commercex/ui';

export default function StorefrontLoading() {
  return (
    <Surface variant="default" padding="lg" aria-busy="true" aria-live="polite">
      <Inline gap="sm">
        <Spinner size="sm" label="Loading storefront view" />
        <Text variant="muted">Loading storefront view...</Text>
      </Inline>
    </Surface>
  );
}
