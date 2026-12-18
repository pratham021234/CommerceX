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
import Link from 'next/link';
import { StorefrontSection } from '../components/StorefrontShell';
import {
  STOREFRONT_CATEGORY_NAV,
  STOREFRONT_ROUTES,
  createStorefrontMetadata,
} from '../navigation/routes';
import styles from '../components/StorefrontShell.module.css';

export const metadata = createStorefrontMetadata('home');

export default function StorefrontHomePage() {
  const totalRoutes = Object.keys(STOREFRONT_ROUTES).length;

  return (
    <Stack gap="lg">
      <StorefrontSection ariaLabelledBy="storefront-heading">
        <Surface variant="default" padding="lg">
          <Stack gap="md">
            <Inline gap="sm" justify="between">
              <Badge tone="info" size="sm">
                Phase 1, Step 1.3 — Navigation &amp; Route Foundation
              </Badge>
              <StatusIndicator
                tone="success"
                label={`${String(totalRoutes)} Planned Routes Wired`}
              />
            </Inline>
            <Heading level={1} size="display" id="storefront-heading">
              CommerceX — Customer Storefront
            </Heading>
            <Text variant="body-lg">
              An editorial, accessible retail storefront foundation powered by{' '}
              <code>@commercex/ui</code> and Next.js App Router. Future storefront features will
              connect to the CommerceX API over <code>{API_PREFIX_V1}</code>.
            </Text>
            <Inline gap="md">
              <Link href="/shop" className={styles.navLink}>
                Explore Shop Route
              </Link>
              {STOREFRONT_CATEGORY_NAV.map((category) => (
                <Link key={category.id} href={category.href} className={styles.footerLink}>
                  {category.label}
                </Link>
              ))}
            </Inline>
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
            description="Product catalogue discovery, search, product detail pages, cart, customer authentication, and checkout routes are scaffolded and awaiting API integration in subsequent phases."
          />
        </Stack>
      </StorefrontSection>
    </Stack>
  );
}
