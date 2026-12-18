import { Inline, Spinner, Surface, Text } from '@commercex/ui';

export default function OperationsLoading() {
  return (
    <Surface variant="default" padding="lg" aria-busy="true" aria-live="polite">
      <Inline gap="sm">
        <Spinner size="sm" label="Loading Operations Console workspace" />
        <Text variant="muted">Loading Operations Console workspace...</Text>
      </Inline>
    </Surface>
  );
}
