"use client";

/**
 * PromptLab — React Error Boundary
 *
 * Catches runtime errors in the component tree and displays a friendly
 * error UI with retry capability. Supports optional custom fallback.
 */

import React, { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";

// ─── Types ──────────────────────────────────────────────────────────────────

interface ErrorBoundaryProps {
  children: ReactNode;
  /** Custom fallback component to render on error */
  fallback?: ReactNode;
  /** Custom error title */
  title?: string;
  /** Whether to show the retry button (default: true) */
  showRetry?: boolean;
  /** Whether to show the "Go Home" button (default: false) */
  showHome?: boolean;
  /** Custom retry handler (default: remounts children) */
  onRetry?: () => void;
  /** Called when an error is caught */
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

// ─── Default Error UI ───────────────────────────────────────────────────────

function DefaultErrorFallback({
  title,
  error,
  showRetry,
  showHome,
  onRetry,
  onHome,
}: {
  title?: string;
  error: Error | null;
  showRetry: boolean;
  showHome: boolean;
  onRetry: () => void;
  onHome: () => void;
}) {
  return (
    <div className="flex min-h-[400px] items-center justify-center p-6">
      <div className="mx-auto max-w-md text-center">
        {/* Error Icon */}
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
          <AlertTriangle className="h-8 w-8 text-destructive" />
        </div>

        {/* Error Title */}
        <h2 className="mb-2 text-xl font-semibold tracking-tight text-foreground">
          {title || "Something went wrong"}
        </h2>

        {/* Error Description */}
        <p className="mb-6 text-sm text-muted-foreground">
          An unexpected error occurred in this section. This has been logged for
          our team to investigate.
        </p>

        {/* Error Details (only in development) */}
        {error && process.env.NODE_ENV === "development" && (
          <div className="mb-6 rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-left">
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-destructive">
              Error Details (Dev Only)
            </p>
            <pre className="max-h-48 overflow-auto whitespace-pre-wrap text-xs text-muted-foreground">
              {error.message}
            </pre>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-center gap-3">
          {showRetry && (
            <button
              onClick={onRetry}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </button>
          )}
          {showHome && (
            <button
              onClick={onHome}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2"
            >
              <Home className="h-4 w-4" />
              Go Home
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Error Boundary Component ───────────────────────────────────────────────

/**
 * React Error Boundary that catches JavaScript errors in its child component tree.
 *
 * Features:
 * - Displays a friendly error UI when an error is caught
 * - Provides a retry button to re-render the failed component
 * - Logs errors to console with structured format
 * - Supports custom fallback component
 * - Supports custom error callback (onError)
 *
 * Usage:
 * ```tsx
 * <ErrorBoundary title="Chat failed to load">
 *   <ChatComponent />
 * </ErrorBoundary>
 * ```
 *
 * With custom fallback:
 * ```tsx
 * <ErrorBoundary fallback={<CustomErrorUI />}>
 *   <ChatComponent />
 * </ErrorBoundary>
 * ```
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    this.setState({ errorInfo });

    // Log error to console with structured format
    console.error("[ErrorBoundary] Caught error:", {
      message: error.message,
      name: error.name,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
    });

    // Call custom error handler if provided
    this.props.onError?.(error, errorInfo);
  }

  handleRetry = (): void => {
    // Reset error state, which will re-render children
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });

    // Call custom retry handler if provided
    this.props.onRetry?.();
  };

  handleHome = (): void => {
    // Navigate to home page
    window.location.href = "/";
  };

  render(): ReactNode {
    if (this.state.hasError) {
      // If custom fallback is provided, use it
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Otherwise, use the default error UI
      return (
        <DefaultErrorFallback
          title={this.props.title}
          error={this.state.error}
          showRetry={this.props.showRetry !== false}
          showHome={this.props.showHome === true}
          onRetry={this.handleRetry}
          onHome={this.handleHome}
        />
      );
    }

    return this.props.children;
  }
}

// ─── Convenience Wrapper Hooks ──────────────────────────────────────────────

/**
 * Creates a stable key that changes when a dependency changes,
 * useful for forcing component remounts.
 *
 * @example
 * ```tsx
 * const resetKey = useResetKey(isConnected);
 * return <ErrorBoundary key={resetKey}>...</ErrorBoundary>;
 * ```
 */
export function useResetKey(...deps: unknown[]): number {
  const [key, setKey] = React.useReducer((x: number) => x + 1, 0);
  const prevDepsRef = React.useRef(deps);

  React.useEffect(() => {
    const prev = prevDepsRef.current;
    const changed = deps.some((d, i) => d !== prev[i]);
    if (changed) {
      setKey();
      prevDepsRef.current = deps;
    }
  }, deps);

  return key;
}

export default ErrorBoundary;
