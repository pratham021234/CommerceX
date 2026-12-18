import { Stack, Surface, Text } from '@commercex/ui';
import Link from 'next/link';
import { StorefrontPlaceholderPage } from '../../../components/StorefrontPageTemplate';
import { STOREFRONT_CATEGORY_NAV, createStorefrontMetadata } from '../../../navigation/routes';
import styles from '../../../components/StorefrontShell.module.css';

export const metadata = createStorefrontMetadata('shop');

export default function ShopPage() {
  return (
    <StorefrontPlaceholderPage routeKey="shop">
      <Surface variant="outlined" padding="lg">
        <Stack gap="md">
          <Text variant="body">
            The Shop index connects shoppers to planned category routes. Category merchandising and
            catalogue listings are not yet active.
          </Text>
          <ul className={styles.categoryList}>
            {STOREFRONT_CATEGORY_NAV.map((category) => (
              <li key={category.id}>
                <Link href={category.href} className={styles.navLink}>
                  {category.label}
                </Link>
              </li>
            ))}
          </ul>
        </Stack>
      </Surface>
    </StorefrontPlaceholderPage>
  );
}
