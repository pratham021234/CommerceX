import { StorefrontPlaceholderPage } from '../../../components/StorefrontPageTemplate';
import { createStorefrontMetadata } from '../../../navigation/routes';

export const metadata = createStorefrontMetadata('login');

export default function LoginPage() {
  return <StorefrontPlaceholderPage routeKey="login" />;
}
