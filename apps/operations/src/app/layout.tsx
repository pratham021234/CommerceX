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
    'Independently developed internal commerce operations console foundation built with Next.js App Router. Not Salesforce Business Manager.',
};

export interface RootLayoutProps {
  readonly children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body>
        <OperationsShell>{children}</OperationsShell>
      </body>
    </html>
  );
}
