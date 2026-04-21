'use client';

import { useEffect, type ReactNode } from 'react';
import { ThemeProvider as NextThemesProvider } from 'next-themes';
import { Toaster } from 'sonner';
import { useAppStore, useHydrated } from '@/lib/store';

interface ProvidersProps {
  children: ReactNode;
}

/**
 * Client-side providers wrapper.
 *
 * Wraps the app with:
 * 1. **next-themes ThemeProvider** — Handles dark/light mode with class strategy
 * 2. **sonner Toaster** — Toast notification system
 * 3. **Store Hydration Sync** — Bridges Zustand's persisted isDarkMode with next-themes
 *
 * Order matters: ThemeProvider must wrap children so it can apply classes,
 * but we sync the store's dark mode preference after hydration to avoid flash.
 */
export function Providers({ children }: ProvidersProps) {
  const hydrated = useHydrated();
  const isDarkMode = useAppStore((s) => s.isDarkMode);
  const setDarkMode = useAppStore((s) => s.setDarkMode);
  const setHydrated = useAppStore((s) => {
    // This returns the _hydrated setter using a trick:
    // We need to set _hydrated to true after mount
    return () => {};
  });

  // Sync Zustand store dark mode with next-themes after hydration
  useEffect(() => {
    if (!hydrated) return;

    const root = document.documentElement;
    const currentTheme = root.classList.contains('dark');

    if (currentTheme !== isDarkMode) {
      // Sync from actual theme (set by next-themes or system) back to store
      setDarkMode(currentTheme);
    }
  }, [hydrated]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
      storageKey="promptlab-theme"
    >
      {children}
      <Toaster
        position="bottom-right"
        toastOptions={{
          className: 'toast-notification',
          duration: 4000,
          // Styling is handled via globals.css for dark mode compatibility
        }}
        richColors
        closeButton
      />
    </NextThemesProvider>
  );
}
