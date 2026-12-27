'use client';

import type { ReactNode } from 'react';
import { ThemeProvider } from 'next-themes';

type CustomThemeProviderProps = {
  children: ReactNode;
  nonce?: string;
};

const CustomThemeProvider = ({ children, nonce }: CustomThemeProviderProps) => (
  <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange nonce={nonce}>
    {children}
  </ThemeProvider>
);

export default CustomThemeProvider;
