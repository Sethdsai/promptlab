"use client";

import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="flex flex-col items-center gap-6 text-center max-w-md animate-fade-in">
        {/* 404 illustration */}
        <div className="relative">
          <div className="h-24 w-24 rounded-3xl bg-surface border border-border flex items-center justify-center">
            <span className="text-5xl font-bold gradient-text">4</span>
          </div>
          <div className="absolute -right-4 top-2 h-16 w-16 rounded-2xl bg-surface border border-border flex items-center justify-center shadow-lg">
            <span className="text-4xl font-bold gradient-text">0</span>
          </div>
          <div className="absolute -bottom-2 left-2 h-14 w-14 rounded-xl bg-surface border border-border flex items-center justify-center shadow-md">
            <span className="text-3xl font-bold gradient-text">4</span>
          </div>
        </div>

        {/* Message */}
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-foreground">
            Page Not Found
          </h1>
          <p className="text-text-secondary leading-relaxed">
            The page you&apos;re looking for doesn&apos;t exist or has been moved.
            Let&apos;s get you back to testing AI models.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 h-9 px-5 rounded-lg text-sm font-medium gradient-bg gradient-bg-hover text-white shadow-md hover:shadow-lg hover:shadow-glow transition-all duration-200"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            Back to Home
          </Link>
          <button
            onClick={() => typeof window !== "undefined" && window.history.back()}
            className="inline-flex items-center justify-center gap-2 h-9 px-5 rounded-lg text-sm font-medium bg-secondary text-secondary-foreground border border-border hover:bg-secondary-hover hover:border-border-hover transition-all duration-200 cursor-pointer"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
}
