import { OperationsPlaceholderPage } from '../../../components/OperationsPageTemplate';
import { createOperationsMetadata } from '../../../navigation/routes';

export const metadata = createOperationsMetadata('contentEditorial');

export default function ContentEditorialPage() {
  return <OperationsPlaceholderPage routeKey="contentEditorial" />;
}
