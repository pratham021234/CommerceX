import '@commercex/ui/tokens.css';
import '@commercex/ui/themes/storefront.css';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { StorefrontShell } from '../components/StorefrontShell';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'CommerceX — Customer Storefront',
    template: '%s | CommerceX Storefront',
  },
  description:
    'Independently developed B2C commerce storefront application foundation built with Next.js App Router and @commercex/ui.',
};

export interface RootLayoutProps {
  readonly children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" data-theme="storefront">
      <body>
        <StorefrontShell>{children}</StorefrontShell>
      </body>
    </html>
  );
}
