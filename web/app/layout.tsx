import type { Metadata, Viewport } from 'next';
import { Geist } from 'next/font/google';
import { headers } from 'next/headers';

import CustomThemeProvider from '@/components/custom/custom-theme-provider';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { NONCE_HEADER } from '@/lib/proxy-headers';

import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: { default: 'Gym Management System', template: '%s | Gym Management System' },
  description: 'Members, memberships, payments and attendance for one gym.',
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
};

const RootLayout = async ({ children }: LayoutProps<'/'>) => {
  const nonce = (await headers()).get(NONCE_HEADER) ?? undefined;

  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased scroll-pt-18 max-md:scroll-pb-20`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col">
        <CustomThemeProvider nonce={nonce}>
          <TooltipProvider>{children}</TooltipProvider>
          <Toaster position="bottom-right" mobileOffset={{ bottom: 80 }} visibleToasts={3} duration={5000} closeButton />
        </CustomThemeProvider>
      </body>
    </html>
  );
};

export default RootLayout;
