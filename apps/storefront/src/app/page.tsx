import { API_PREFIX_V1 } from '@commercex/contracts';
import {
  Badge,
  Divider,
  EmptyState,
  Heading,
  Inline,
  Stack,
  StatusIndicator,
  Surface,
  Text,
} from '@commercex/ui';
import { StorefrontSection } from '../components/StorefrontShell';

export default function StorefrontHomePage() {
  return (
    <Stack gap="lg">
      <StorefrontSection ariaLabelledBy="storefront-heading">
        <Surface variant="default" padding="lg">
          <Stack gap="md">
            <Inline gap="sm" justify="between">
              <Badge tone="info" size="sm">
                Phase 1, Step 1.2 — Design System Foundation
              </Badge>
              <StatusIndicator tone="success" label="Application Shell Ready" />
            </Inline>
            <Heading level={1} size="display" id="storefront-heading">
              CommerceX — Customer Storefront
            </Heading>
            <Text variant="body-lg">
              An editorial, accessible retail storefront foundation powered by{' '}
              <code>@commercex/ui</code> design tokens and reusable UI primitives. Future storefront
              workflows will connect to the CommerceX API over <code>{API_PREFIX_V1}</code>.
            </Text>
          </Stack>
        </Surface>
      </StorefrontSection>

      <Divider />

      <StorefrontSection ariaLabelledBy="planned-features-heading">
        <Stack gap="md">
          <Heading level={2} id="planned-features-heading">
            Upcoming Commerce Capabilities
          </Heading>
          <EmptyState
            title="Commerce Modules Not Yet Connected"
            description="Product catalogue discovery, search, product detail pages, cart, customer authentication, and checkout will be implemented in subsequent development phases."
          />
        </Stack>
      </StorefrontSection>
    </Stack>
  );
}
