export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-6">
        {/* Animated logo mark */}
        <div className="relative">
          <div className="h-16 w-16 rounded-2xl gradient-bg animate-pulse-glow flex items-center justify-center">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-spin-slow"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          {/* Orbiting dots */}
          <div className="absolute -inset-3 animate-spin-slow">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 h-1.5 w-1.5 rounded-full bg-primary" />
          </div>
          <div className="absolute -inset-5" style={{ animation: "spin 4s linear infinite reverse" }}>
            <div className="absolute top-0 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-accent-blue" />
          </div>
        </div>

        {/* Brand text */}
        <div className="text-center">
          <h1 className="text-xl font-bold gradient-text mb-1">PromptLab</h1>
          <p className="text-sm text-muted-foreground">Initializing workspace…</p>
        </div>

        {/* Skeleton bars */}
        <div className="flex flex-col gap-3 w-64">
          <div className="skeleton h-3 w-full rounded-full" />
          <div className="skeleton h-3 w-4/5 rounded-full" style={{ animationDelay: "0.15s" }} />
          <div className="skeleton h-3 w-3/5 rounded-full" style={{ animationDelay: "0.3s" }} />
        </div>
      </div>
    </div>
  );
}
