/**
 * PromptLab — Centralized UI Content
 *
 * All user-facing text lives here. Import `content` and reference
 * strings by section to keep components clean and copy consistent.
 *
 * Terminology guide (stay consistent everywhere):
 *   - "provider"   → the platform (OpenAI, Anthropic, Google, Mistral, HuggingFace)
 *   - "model"      → a specific model inside a provider (GPT-4o, Claude Sonnet, …)
 *   - "benchmark"  → a head-to-head comparison run
 *   - "leaderboard"→ aggregate performance rankings
 *   - "session"    → a single chat conversation
 *   - "prompt"     → the user's message / input
 */

export const content = {
  // ── App ──────────────────────────────────────────────
  app: {
    name: "PromptLab",
    tagline: "Compare AI models, side by side.",
    description:
      "Run prompts against OpenAI, Anthropic, Google, Mistral, and HuggingFace models — then see the results in a shared leaderboard.",
  },

  // ── Navigation ──────────────────────────────────────
  nav: {
    playground: "Playground",
    benchmark: "Benchmark",
    history: "History",
    leaderboard: "Leaderboard",
  },

  // ── Playground ──────────────────────────────────────
  playground: {
    title: "AI Playground",
    subtitle: "Chat with any model in real time",

    placeholder: "Ask anything…",
    send: "Send",
    stop: "Stop generating",
    regenerate: "Regenerate",
    copy: "Copy",
    copied: "Copied!",
    newChat: "New Chat",

    // Settings panel
    settings: "Model Settings",
    settingsDescription: "Adjust generation parameters for the active model.",
    temperature: "Temperature",
    temperatureDescription:
      "Higher values produce more creative output; lower values are more focused.",
    maxTokens: "Max Tokens",
    maxTokensDescription:
      "Maximum number of tokens the model can generate in a single response.",
    topP: "Top P",
    topPDescription:
      "Nucleus sampling threshold. Lower values narrow the pool of candidate tokens.",
    systemPrompt: "System Prompt",
    systemPromptPlaceholder: "You are a helpful assistant…",

    emptyState: {
      title: "Start a conversation",
      subtitle:
        "Pick a provider and model, then type a prompt to get going.",
      suggestions: [
        "Explain quantum computing in simple terms",
        "Write a Python function to sort a list",
        "What are the latest trends in AI?",
        "Help me debug this code: for i in range(len(arr)): arr[i] = arr[i] * 2",
      ],
    },

    message: {
      you: "You",
      assistant: "Assistant",
      thinking: "Thinking…",
      errorGenerating: "Something went wrong while generating a response.",
    },
  },

  // ── Benchmark ───────────────────────────────────────
  benchmark: {
    title: "Model Benchmark",
    subtitle: "Compare models head-to-head with a single prompt",

    addModel: "Add Model",
    removeModel: "Remove",
    runBenchmark: "Run Benchmark",
    clearResults: "Clear Results",
    exportResults: "Export Results",

    promptLabel: "Prompt",
    promptPlaceholder: "Enter a prompt to send to every selected model…",

    emptyState: {
      title: "No models selected",
      subtitle: "Add at least two models to run a comparison.",
      hint: "Use the dropdowns above to pick models from different providers.",
    },

    results: {
      title: "Results",
      noResults: "Run a benchmark to see side-by-side responses.",
      tokens: "tokens",
      time: "time",
      winner: "Fastest",
      copyResponse: "Copy response",
    },

    progress: {
      running: "Running benchmark…",
      complete: "Benchmark complete",
      failed: "Some models failed to respond",
    },

    modelCard: {
      noResponse: "No response received",
      errorResponse: "Error",
      latency: "Latency",
    },
  },

  // ── History ─────────────────────────────────────────
  history: {
    title: "History",
    subtitle: "Your past conversations and benchmarks",

    search: "Search conversations…",
    noResults: "No matching sessions found.",

    filters: {
      all: "All",
      playground: "Playground",
      benchmark: "Benchmarks",
    },

    sessionCard: {
      messages: "messages",
      models: "models",
      lastActive: "Last active",
    },

    emptyState: {
      title: "No history yet",
      subtitle: "Start chatting in the Playground or run a Benchmark to build up your history.",
    },

    delete: "Delete",
    deleteConfirm: "Are you sure you want to delete this session? This cannot be undone.",
    open: "Open",
  },

  // ── Leaderboard ─────────────────────────────────────
  leaderboard: {
    title: "Leaderboard",
    subtitle: "See how models stack up based on your benchmarks",

    stats: {
      totalBenchmarks: "Total Benchmarks",
      totalModels: "Models Tested",
      avgLatency: "Avg. Latency",
      fastestModel: "Fastest Model",
    },

    table: {
      rank: "#",
      model: "Model",
      provider: "Provider",
      avgScore: "Avg. Score",
      avgLatency: "Avg. Latency",
      wins: "Wins",
      benchmarks: "Benchmarks",
      lastRun: "Last Run",
    },

    emptyState: {
      title: "No data yet",
      subtitle: "Run some benchmarks to populate the leaderboard.",
    },

    scoring: {
      title: "How scoring works",
      description:
        "Each benchmark response is scored on latency, token usage, and output quality. The leaderboard aggregates these across all your benchmarks.",
    },

    timeRange: {
      all: "All time",
      week: "Past week",
      month: "Past month",
    },
  },

  // ── Providers ───────────────────────────────────────
  providers: {
    openai: {
      name: "OpenAI",
      description: "GPT-4o, GPT-4o Mini, GPT-3.5 Turbo",
      models: ["gpt-4o", "gpt-4o-mini", "gpt-3.5-turbo"],
    },
    anthropic: {
      name: "Anthropic",
      description: "Claude Sonnet, Claude Haiku",
      models: ["claude-sonnet-4-20250514", "claude-haiku-4-20250414"],
    },
    google: {
      name: "Google",
      description: "Gemini Pro, Gemini Flash",
      models: ["gemini-2.5-pro", "gemini-2.5-flash"],
    },
    mistral: {
      name: "Mistral",
      description: "Mistral Large, Mistral Small",
      models: ["mistral-large-latest", "mistral-small-latest"],
    },
    huggingface: {
      name: "HuggingFace",
      description: "Open-source models",
      models: [],
    },
  },

  // ── Common labels ───────────────────────────────────
  common: {
    loading: "Loading…",
    save: "Save",
    cancel: "Cancel",
    confirm: "Confirm",
    close: "Close",
    refresh: "Refresh",
    retry: "Retry",
    export: "Export",
    import: "Import",
    settings: "Settings",
    help: "Help",
    yes: "Yes",
    no: "No",
    noData: "No data available",
  },

  // ── Error messages ──────────────────────────────────
  errors: {
    noProvider: "Please select a provider.",
    noModel: "Please select a model.",
    noApiKey: "API key not configured for {provider}.",
    noPrompt: "Please enter a prompt first.",
    rateLimited: "Rate limited. Please wait a moment and try again.",
    networkError: "Network error — check your connection and try again.",
    serverError: "Something went wrong on our end. Please try again.",
    authError: "Authentication failed. Please check your API key.",
    invalidModel: "The selected model is not available.",
    maxTokensExceeded: "The response was cut short because it exceeded the token limit.",
    benchmarkFailed: "The benchmark could not be completed. Please try again.",
    sessionNotFound: "This session could not be found. It may have been deleted.",
    deleteFailed: "Failed to delete. Please try again.",
    unknown: "An unexpected error occurred.",
  },

  // ── Toast messages ──────────────────────────────────
  toasts: {
    sessionSaved: "Session saved.",
    sessionDeleted: "Session deleted.",
    benchmarkStarted: "Benchmark started.",
    benchmarkComplete: "Benchmark complete!",
    resultsCopied: "Results copied to clipboard.",
    apikeySaved: "API key saved.",
    apikeyRemoved: "API key removed.",
    settingsSaved: "Settings updated.",
    exportSuccess: "Exported successfully.",
  },
} as const;
