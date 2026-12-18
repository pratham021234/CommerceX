import { StorefrontPlaceholderPage } from '../../../components/StorefrontPageTemplate';
import { createStorefrontMetadata } from '../../../navigation/routes';

export const metadata = createStorefrontMetadata('register');

export default function RegisterPage() {
  return <StorefrontPlaceholderPage routeKey="register" />;
}
