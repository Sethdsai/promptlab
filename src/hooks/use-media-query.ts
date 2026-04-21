'use client';

import { useState, useEffect, useCallback, useSyncExternalStore } from 'react';

// ─── Breakpoint Constants ───────────────────────────────────────────────────

export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

export type Breakpoint = keyof typeof BREAKPOINTS;

// ─── Media Query Subscription (Optimized with useSyncExternalStore) ─────────
// Uses a shared listener map to avoid duplicate event listeners when
// multiple components subscribe to the same media query.

const mediaQueryListeners = new Map<string, MediaQueryList>();
const mediaQuerySubscribers = new Map<string, Set<() => void>>();

function getMediaQuery(query: string): MediaQueryList {
  if (!mediaQueryListeners.has(query)) {
    const mql = window.matchMedia(query);
    mediaQueryListeners.set(query, mql);

    // Listen for changes and notify all subscribers
    mql.addEventListener('change', () => {
      const subs = mediaQuerySubscribers.get(query);
      if (subs) {
        subs.forEach((callback) => callback());
      }
    });
  }
  return mediaQueryListeners.get(query)!;
}

function subscribeToMediaQuery(query: string, callback: () => void): () => void {
  if (!mediaQuerySubscribers.has(query)) {
    mediaQuerySubscribers.set(query, new Set());
  }
  mediaQuerySubscribers.get(query)!.add(callback);

  return () => {
    mediaQuerySubscribers.get(query)?.delete(callback);
    // Cleanup empty entries
    if (mediaQuerySubscribers.get(query)?.size === 0) {
      mediaQuerySubscribers.delete(query);
    }
  };
}

/**
 * Hook that returns `true` if the given media query matches.
 *
 * Uses `useSyncExternalStore` for optimal React 18+ concurrent mode support
 * and avoids the "tearing" issue of useState + useEffect.
 *
 * SSR-safe: returns `false` on the server to avoid hydration mismatches.
 *
 * @example
 * ```tsx
 * const isWide = useMediaQuery('(min-width: 1024px)');
 * const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
 * ```
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      // Only subscribe on the client
      if (typeof window === 'undefined') return () => {};
      return subscribeToMediaQuery(query, onStoreChange);
    },
    [query]
  );

  const getSnapshot = useCallback(() => {
    if (typeof window === 'undefined') return false;
    return getMediaQuery(query).matches;
  }, [query]);

  const getServerSnapshot = useCallback(() => {
    return false; // SSR default
  }, []);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/**
 * Convenience hook: returns `true` on mobile-sized screens (< md breakpoint).
 *
 * SSR-safe: returns `false` on server, `true`/`false` on client once mounted.
 */
export function useIsMobile(): boolean {
  return !useMediaQuery(`(min-width: ${BREAKPOINTS.md}px)`);
}

/**
 * Returns the current active breakpoint name based on viewport width.
 *
 * SSR-safe: returns `'md'` as a safe default on the server.
 *
 * @example
 * ```tsx
 * const breakpoint = useBreakpoint(); // 'sm' | 'md' | 'lg' | 'xl' | '2xl'
 * if (breakpoint === 'lg') { // desktop layout }
 * ```
 */
export function useBreakpoint(): Breakpoint {
  const [breakpoint, setBreakpoint] = useState<Breakpoint>('md');

  useEffect(() => {
    const checkBreakpoint = () => {
      const width = window.innerWidth;
      if (width >= BREAKPOINTS['2xl']) setBreakpoint('2xl');
      else if (width >= BREAKPOINTS.xl) setBreakpoint('xl');
      else if (width >= BREAKPOINTS.lg) setBreakpoint('lg');
      else if (width >= BREAKPOINTS.md) setBreakpoint('md');
      else setBreakpoint('sm');
    };

    checkBreakpoint();

    const mql = window.matchMedia(`(min-width: ${BREAKPOINTS.sm}px)`);
    mql.addEventListener('change', checkBreakpoint);
    return () => mql.removeEventListener('change', checkBreakpoint);
  }, []);

  return breakpoint;
}
