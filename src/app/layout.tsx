import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Suspense } from "react";
import { Providers } from "@/components/providers";
import { AppShell } from "@/components/app-shell";
import "./globals.css";

// ─── Fonts ───────────────────────────────────────────────────────────────────

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

// ─── Metadata ────────────────────────────────────────────────────────────────

export const metadata: Metadata = {
  title: {
    default: "PromptLab — AI Model Testing Platform",
    template: "%s | PromptLab",
  },
  description:
    "Test and compare AI models across multiple providers. Run benchmarks, save sessions, and track performance with PromptLab.",
  keywords: [
    "AI",
    "LLM",
    "benchmark",
    "testing",
    "OpenAI",
    "Anthropic",
    "Google",
    "Mistral",
    "HuggingFace",
    "model comparison",
  ],
  authors: [{ name: "PromptLab" }],
  creator: "PromptLab",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "PromptLab",
    title: "PromptLab — AI Model Testing Platform",
    description:
      "Test and compare AI models across multiple providers. Run benchmarks, save sessions, and track performance.",
  },
  twitter: {
    card: "summary_large_image",
    title: "PromptLab — AI Model Testing Platform",
    description:
      "Test and compare AI models across multiple providers. Run benchmarks, save sessions, and track performance.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
};

// ─── Root Layout ─────────────────────────────────────────────────────────────

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-background font-sans antialiased">
        <Providers>
          <Suspense>
            <AppShell>{children}</AppShell>
          </Suspense>
        </Providers>
      </body>
    </html>
  );
}
