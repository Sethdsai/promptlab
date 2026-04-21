"use client";

import React, { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useTheme } from "next-themes";
import {
  FlaskConical,
  MessageSquare,
  BarChart3,
  Clock,
  Trophy,
  Sun,
  Moon,
  PanelLeftClose,
  PanelLeft,
  Menu,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

export type TabId = "playground" | "benchmark" | "history" | "leaderboard";

interface NavItem {
  id: TabId;
  label: string;
  icon: React.ElementType;
  description: string;
}

// ─── Constants ───────────────────────────────────────────────────────────────

export const NAV_ITEMS: NavItem[] = [
  {
    id: "playground",
    label: "Playground",
    icon: MessageSquare,
    description: "Chat with AI models",
  },
  {
    id: "benchmark",
    label: "Benchmark",
    icon: BarChart3,
    description: "Parallel model testing",
  },
  {
    id: "history",
    label: "History",
    icon: Clock,
    description: "Saved sessions",
  },
  {
    id: "leaderboard",
    label: "Leaderboard",
    icon: Trophy,
    description: "Stats & rankings",
  },
];

export const DEFAULT_TAB: TabId = "playground";

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Get the active tab from the current URL search params */
export function getActiveTab(searchParams: URLSearchParams): TabId {
  const tab = searchParams.get("tab");
  if (tab && NAV_ITEMS.some((item) => item.id === tab)) {
    return tab as TabId;
  }
  return DEFAULT_TAB;
}

/** Build a URL path with the given tab */
export function buildTabUrl(tab: TabId): string {
  return `/?tab=${tab}`;
}

// ─── Theme Toggle ────────────────────────────────────────────────────────────

function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <button
        className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
        aria-label="Toggle theme"
      >
        <div className="h-4 w-4" />
      </button>
    );
  }

  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
    >
      {theme === "dark" ? (
        <Sun className="h-4 w-4" />
      ) : (
        <Moon className="h-4 w-4" />
      )}
    </button>
  );
}

// ─── Nav Item Component ──────────────────────────────────────────────────────

function SidebarNavItem({
  item,
  isActive,
  collapsed,
}: {
  item: NavItem;
  isActive: boolean;
  collapsed: boolean;
}) {
  const Icon = item.icon;

  return (
    <Link
      href={buildTabUrl(item.id)}
      className={`
        group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium
        transition-all duration-150
        ${
          isActive
            ? "bg-primary/15 text-primary"
            : "text-muted-foreground hover:bg-surface-hover hover:text-foreground"
        }
        ${collapsed ? "justify-center px-2" : ""}
      `}
      title={collapsed ? item.label : undefined}
    >
      {/* Active indicator bar */}
      {isActive && (
        <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-primary transition-all" />
      )}
      <Icon className={`h-[18px] w-[18px] shrink-0 ${isActive ? "text-primary" : ""}`} />
      {!collapsed && (
        <span className="truncate">{item.label}</span>
      )}
      {/* Tooltip for collapsed state */}
      {collapsed && (
        <span
          className="
            pointer-events-none absolute left-full ml-2 z-50 whitespace-nowrap rounded-md
            bg-surface px-2.5 py-1.5 text-xs font-medium text-foreground
            shadow-md opacity-0 transition-opacity group-hover:opacity-100
            border border-border
          "
        >
          {item.label}
          <span className="ml-1.5 text-muted-foreground">{item.description}</span>
        </span>
      )}
    </Link>
  );
}

// ─── Mobile Sidebar ──────────────────────────────────────────────────────────

function MobileSidebar({
  activeTab,
  isOpen,
  onClose,
}: {
  activeTab: TabId;
  isOpen: boolean;
  onClose: () => void;
}) {
  // Close on outside click
  const handleBackdropClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === e.currentTarget) onClose();
    },
    [onClose]
  );

  // Close on escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`
          fixed inset-0 z-40 bg-overlay backdrop-blur-sm transition-opacity duration-200
          ${isOpen ? "opacity-100" : "pointer-events-none opacity-0"}
        `}
        onClick={handleBackdropClick}
        aria-hidden="true"
      />

      {/* Drawer */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-border
          bg-background transition-transform duration-200 ease-out
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
        role="navigation"
        aria-label="Mobile navigation"
      >
        {/* Mobile header */}
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <Link href="/" className="flex items-center gap-2.5" onClick={onClose}>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <FlaskConical className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold tracking-tight text-foreground">
              PromptLab
            </span>
          </Link>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-surface-hover hover:text-foreground"
            aria-label="Close navigation"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        </div>

        {/* Mobile nav items */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {NAV_ITEMS.map((item) => (
            <SidebarNavItem
              key={item.id}
              item={item}
              isActive={activeTab === item.id}
              collapsed={false}
            />
          ))}
        </nav>

        {/* Mobile footer */}
        <div className="border-t border-border p-3">
          <div className="flex items-center justify-between rounded-lg bg-surface-hover/50 px-3 py-2">
            <span className="text-xs text-muted-foreground">Appearance</span>
            <ThemeToggle />
          </div>
        </div>
      </aside>
    </>
  );
}

// ─── Desktop Sidebar ─────────────────────────────────────────────────────────

function DesktopSidebar({
  activeTab,
  collapsed,
  onToggleCollapse,
}: {
  activeTab: TabId;
  collapsed: boolean;
  onToggleCollapse: () => void;
}) {
  return (
    <aside
      className={`
        relative hidden h-screen flex-col border-r border-border bg-background
        transition-all duration-200 ease-out md:flex
        ${collapsed ? "w-[68px]" : "w-[260px]"}
      `}
      role="navigation"
      aria-label="Main navigation"
    >
      {/* Logo / Brand */}
      <div
        className={`
          flex h-16 items-center border-b border-border
          ${collapsed ? "justify-center px-2" : "gap-2.5 px-4"}
        `}
      >
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary shadow-glow">
            <FlaskConical className="h-4 w-4 text-primary-foreground" />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-lg font-bold tracking-tight text-foreground">
                PromptLab
              </span>
              <span className="text-[0.65rem] text-muted-foreground">
                AI Model Testing
              </span>
            </div>
          )}
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {!collapsed && (
          <p className="mb-2 px-3 text-[0.65rem] font-semibold uppercase tracking-wider text-muted-foreground/60">
            Navigation
          </p>
        )}
        {NAV_ITEMS.map((item) => (
          <SidebarNavItem
            key={item.id}
            item={item}
            isActive={activeTab === item.id}
            collapsed={collapsed}
          />
        ))}
      </nav>

      {/* Footer with theme toggle and collapse */}
      <div className="border-t border-border p-3">
        {!collapsed && (
          <div className="mb-2 flex items-center justify-between rounded-lg bg-surface-hover/50 px-3 py-2">
            <span className="text-xs text-muted-foreground">Appearance</span>
            <ThemeToggle />
          </div>
        )}
        <button
          onClick={onToggleCollapse}
          className={`
            flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium
            text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground
            ${collapsed ? "justify-center px-2" : ""}
          `}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <PanelLeft className="h-4 w-4" />
          ) : (
            <>
              <PanelLeftClose className="h-4 w-4" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}

// ─── App Shell (Main Export) ─────────────────────────────────────────────────

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeTab = getActiveTab(searchParams);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("promptlab-sidebar-collapsed");
      return stored === "true";
    }
    return false;
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleToggleCollapse = useCallback(() => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("promptlab-sidebar-collapsed", String(next));
      return next;
    });
  }, []);

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      {/* Desktop sidebar */}
      <DesktopSidebar
        activeTab={activeTab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={handleToggleCollapse}
      />

      {/* Mobile sidebar */}
      <MobileSidebar
        activeTab={activeTab}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      {/* Main content area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top bar (mobile) */}
        <header className="flex h-16 shrink-0 items-center gap-3 border-b border-border px-4 md:hidden">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-surface-hover hover:text-foreground"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary">
              <FlaskConical className="h-3.5 w-3.5 text-primary-foreground" />
            </div>
            <span className="text-base font-bold tracking-tight text-foreground">
              PromptLab
            </span>
          </Link>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
