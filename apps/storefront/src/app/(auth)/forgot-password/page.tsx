import { StorefrontPlaceholderPage } from '../../../components/StorefrontPageTemplate';
import { createStorefrontMetadata } from '../../../navigation/routes';

export const metadata = createStorefrontMetadata('forgotPassword');

export default function ForgotPasswordPage() {
  return <StorefrontPlaceholderPage routeKey="forgotPassword" />;
}
