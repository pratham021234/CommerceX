import '@commercex/ui/tokens.css';
import '@commercex/ui/themes/operations.css';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { OperationsShell } from '../components/OperationsShell';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'CommerceX — Operations Console',
    template: '%s | CommerceX Operations Console',
  },
  description:
    'Independently developed internal commerce operations console built with Next.js App Router and @commercex/ui. Not Salesforce Business Manager.',
};

export interface RootLayoutProps {
  readonly children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" data-theme="operations">
      <body>
        <OperationsShell>{children}</OperationsShell>
      </body>
    </html>
  );
}
