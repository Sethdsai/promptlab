"use client";

import React, { Suspense, lazy, type ComponentType } from "react";
import { useSearchParams } from "next/navigation";
import {
  FlaskConical,
  Loader2,
} from "lucide-react";
import {
  getActiveTab,
  NAV_ITEMS,
  DEFAULT_TAB,
  type TabId,
} from "@/components/app-shell";

// ─── Lazy-loaded tab components (built by Frontend Agent) ────────────────────

const PlaygroundTab = lazy(
  () => import("@/components/playground-tab")
) as ComponentType;
const BenchmarkTab = lazy(
  () => import("@/components/benchmark-tab")
) as ComponentType;
const HistoryTab = lazy(
  () => import("@/components/history-tab")
) as ComponentType;
const LeaderboardTab = lazy(
  () => import("@/components/leaderboard-tab")
) as ComponentType;

// ─── Tab component mapping ───────────────────────────────────────────────────

const TAB_COMPONENTS: Record<TabId, ComponentType> = {
  playground: PlaygroundTab,
  benchmark: BenchmarkTab,
  history: HistoryTab,
  leaderboard: LeaderboardTab,
};

// ─── Tab loading fallback ────────────────────────────────────────────────────

function TabLoadingFallback() {
  return (
    <div className="flex h-full min-h-[400px] flex-col items-center justify-center gap-4">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
      <div className="text-center">
        <p className="text-sm font-medium text-foreground">Loading...</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Preparing your workspace
        </p>
      </div>
    </div>
  );
}

// ─── Empty tab placeholder (used if component fails to load) ─────────────────

function TabPlaceholder({ tabId }: { tabId: TabId }) {
  const navItem = NAV_ITEMS.find((item) => item.id === tabId);
  const Icon = navItem?.icon ?? FlaskConical;

  return (
    <div className="flex h-full min-h-[400px] flex-col items-center justify-center gap-4 px-4">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-surface">
        <Icon className="h-8 w-8 text-muted-foreground/50" />
      </div>
      <div className="text-center">
        <p className="text-sm font-medium text-foreground">
          {navItem?.label ?? tabId}
        </p>
        <p className="mt-1 max-w-sm text-xs text-muted-foreground">
          This section is being built. Check back soon for the{" "}
          {navItem?.label?.toLowerCase()} experience.
        </p>
      </div>
    </div>
  );
}

// ─── Tab page header ─────────────────────────────────────────────────────────

function TabHeader({ tabId }: { tabId: TabId }) {
  const navItem = NAV_ITEMS.find((item) => item.id === tabId);
  const Icon = navItem?.icon ?? FlaskConical;

  return (
    <div className="border-b border-border bg-background/80 px-6 py-4 backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
          <Icon className="h-[18px] w-[18px] text-primary" />
        </div>
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-foreground">
            {navItem?.label ?? "PromptLab"}
          </h1>
          <p className="text-xs text-muted-foreground">
            {navItem?.description ?? "AI Model Testing Platform"}
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Tab content renderer ────────────────────────────────────────────────────

function TabContent({ tabId }: { tabId: TabId }) {
  const Component = TAB_COMPONENTS[tabId];

  if (!Component) {
    return <TabPlaceholder tabId={tabId} />;
  }

  return (
    <ErrorBoundary fallback={<TabPlaceholder tabId={tabId} />}>
      <Suspense fallback={<TabLoadingFallback />}>
        <Component />
      </Suspense>
    </ErrorBoundary>
  );
}

// ─── Simple error boundary ───────────────────────────────────────────────────

import { Component, type ReactNode, type ErrorInfo } from "react";

interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("[PromptLab] Tab rendering error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

// ─── Main Page Content (reads URL params) ────────────────────────────────────

function PageContent() {
  const searchParams = useSearchParams();
  const activeTab = getActiveTab(searchParams);

  return (
    <div className="flex h-full flex-col animate-fade-in">
      <TabHeader tabId={activeTab} />
      <div className="flex-1 p-6">
        <TabContent tabId={activeTab} />
      </div>
    </div>
  );
}

// ─── Page (default export) ───────────────────────────────────────────────────

export default function PromptLabPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-full min-h-[400px] flex-col items-center justify-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10">
            <FlaskConical className="h-6 w-6 animate-pulse-glow text-primary" />
          </div>
          <p className="text-sm text-muted-foreground">Loading PromptLab...</p>
        </div>
      }
    >
      <PageContent />
    </Suspense>
  );
}
