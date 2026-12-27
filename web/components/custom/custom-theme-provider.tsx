'use client';

import type { ReactNode } from 'react';
import { ThemeProvider } from 'next-themes';

type CustomThemeProviderProps = {
  children: ReactNode;
};

const CustomThemeProvider = ({ children }: CustomThemeProviderProps) => (
  <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
    {children}
  </ThemeProvider>
);

export default CustomThemeProvider;
