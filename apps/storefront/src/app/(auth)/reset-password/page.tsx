import { StorefrontPlaceholderPage } from '../../../components/StorefrontPageTemplate';
import { createStorefrontMetadata } from '../../../navigation/routes';

export const metadata = createStorefrontMetadata('resetPassword');

export default function ResetPasswordPage() {
  return <StorefrontPlaceholderPage routeKey="resetPassword" />;
}
