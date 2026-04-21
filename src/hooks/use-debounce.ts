'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Debounces a value by the specified delay.
 *
 * Optimizations:
 * - Only triggers re-render when the debounced value actually changes
 * - Cleans up timer on unmount and when dependencies change
 * - Uses `useState` + `useEffect` for simplicity and reliability
 *
 * @example
 * ```tsx
 * const [search, setSearch] = useState('');
 * const debouncedSearch = useDebounce(search, 300);
 *
 * useEffect(() => {
 *   // This only fires 300ms after the user stops typing
 *   fetchResults(debouncedSearch);
 * }, [debouncedSearch]);
 * ```
 */
export function useDebounce<T>(value: T, delay: number = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}

/**
 * Returns a debounced version of a callback function.
 * The returned function will only fire after `delay` ms of inactivity.
 *
 * @example
 * ```tsx
 * const debouncedSubmit = useDebouncedCallback(handleSubmit, 500);
 *
 * <button onClick={debouncedSubmit}>Submit</button>
 * ```
 */
export function useDebouncedCallback<T extends (...args: unknown[]) => void>(
  callback: T,
  delay: number = 300
): T {
  const callbackRef = useRef(callback);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keep callback ref up to date without triggering effect
  callbackRef.current = callback;

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedFn = useCallback(
    function (...args: Parameters<T>) {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      timerRef.current = setTimeout(() => {
        callbackRef.current(...args);
      }, delay);
    } as T,
    [delay]
  );

  return debouncedFn;
}
