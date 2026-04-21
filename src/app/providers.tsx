import { Providers } from '@/components/providers';

interface RootProvidersProps {
  children: React.ReactNode;
}

/**
 * Root server component that wraps all client-side providers.
 *
 * This is imported by layout.tsx to provide:
 * - Theme provider (dark/light mode via next-themes)
 * - Toast notification system (sonner)
 * - Global state store hydration (Zustand)
 *
 * Server component — no 'use client' directive needed here.
 * The actual client logic lives in `components/providers.tsx`.
 */
export function RootProviders({ children }: RootProvidersProps) {
  return (
    <Providers>
      {children}
    </Providers>
  );
}

export default RootProviders;
