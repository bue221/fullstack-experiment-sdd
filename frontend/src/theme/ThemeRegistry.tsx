'use client';

import * as React from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter';
import { darkTheme } from './theme';

/**
 * ThemeRegistry Component
 * 
 * Provides Material UI theme configuration with SSR support for Next.js App Router.
 * 
 * This component:
 * - Wraps children with AppRouterCacheProvider to prevent FOUC (Flash of Unstyled Content)
 * - Applies the custom dark theme via ThemeProvider
 * - Includes CssBaseline for global style normalization
 * 
 * @param children - React children to be wrapped with theme providers
 */
interface ThemeRegistryProps {
  children: React.ReactNode;
}

export function ThemeRegistry({ children }: ThemeRegistryProps) {
  return (
    <AppRouterCacheProvider>
      <ThemeProvider theme={darkTheme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}

