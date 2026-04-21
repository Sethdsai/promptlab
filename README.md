<p align="center">
  <strong>PromptLab</strong><br/>
  Compare AI models, side by side.
</p>

<p align="center">
  <a href="#quick-start">Quick Start</a> · <a href="#features">Features</a> · <a href="#configuration">Configuration</a> · <a href="#tech-stack">Tech Stack</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15-black?logo=nextdotjs" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-5.x-3178c6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Prisma-6-2d3748?logo=prisma&logoColor=white" alt="Prisma" />
  <img src="https://img.shields.io/badge/License-MIT-green" alt="MIT License" />
</p>

---

PromptLab is an open-source tool for testing and comparing LLM outputs across providers. Send a prompt to multiple models at once, measure latency and token usage, and track performance over time with a built-in leaderboard.

No accounts. No subscriptions. Just point it at your API keys and go.

## Features

- **Playground** — Chat with any supported model in real time. Adjust temperature, max tokens, and system prompts on the fly.
- **Benchmark** — Send the same prompt to several models simultaneously and compare responses side by side.
- **Leaderboard** — Aggregated rankings based on latency, token efficiency, and benchmark wins.
- **History** — Every conversation and benchmark is saved locally so you can revisit past results.
- **Multi-provider** — First-class support for OpenAI, Anthropic, Google Gemini, Mistral, and HuggingFace.
- **Self-hosted** — Runs entirely on your machine. Your API keys never leave your server.

## Screenshots

> Screenshots coming soon. Run the app and try it yourself.

## Quick Start

### Prerequisites

- Node.js 18+ (or Bun)
- API keys for at least one provider

### Install & Run

```bash
git clone https://github.com/your-username/promptlab.git
cd promptlab
npm install
```

Copy the example env file and fill in your API keys:

```bash
cp .env.example .env.local
```

Then start the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Configuration

All provider keys go in `.env.local`. Only add keys for providers you want to use — the app will gracefully hide unavailable providers.

| Variable | Required | Description |
|----------|----------|-------------|
| `OPENAI_API_KEY` | No | Your OpenAI API key |
| `ANTHROPIC_API_KEY` | No | Your Anthropic API key |
| `GOOGLE_GENERATIVE_AI_API_KEY` | No | Your Google AI API key |
| `MISTRAL_API_KEY` | No | Your Mistral API key |
| `HUGGINGFACE_API_KEY` | No | Your HuggingFace API token |

### Minimal `.env.local` example

```env
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
```

## Project Structure

```
promptlab/
├── prisma/
│   └── schema.prisma        # Database schema (SQLite)
├── src/
│   ├── app/
│   │   ├── layout.tsx        # Root layout
│   │   ├── page.tsx          # Main entry point
│   │   ├── globals.css       # Global styles
│   │   └── api/
│   │       ├── chat/         # Chat streaming endpoint
│   │       ├── benchmark/    # Benchmark runner endpoint
│   │       ├── sessions/     # CRUD for chat sessions
│   │       └── leaderboard/  # Leaderboard data
│   ├── components/
│   │   ├── playground-tab.tsx
│   │   ├── benchmark-tab.tsx
│   │   ├── history-tab.tsx
│   │   ├── leaderboard-tab.tsx
│   │   ├── error-boundary.tsx
│   │   └── ui/               # shadcn/ui primitives
│   └── lib/
│       ├── ai-providers.ts   # Provider & model registry
│       ├── content.ts        # Centralized UI text
│       ├── db.ts             # Prisma client
│       ├── store.ts          # Zustand state
│       └── utils.ts          # Helper functions
├── public/                   # Static assets
└── package.json
```

## Tech Stack

| Layer | Choice | Why |
|-------|--------|-----|
| Framework | Next.js 15 (App Router) | Server components, streaming, API routes |
| Language | TypeScript 5 | Type safety across the stack |
| Styling | Tailwind CSS 4 + shadcn/ui | Rapid UI with consistent design tokens |
| Database | SQLite via Prisma | Zero-config persistence, no external DB needed |
| AI SDK | Vercel AI SDK | Unified interface across all LLM providers |
| State | Zustand | Lightweight client-side state management |
| Markdown | react-markdown + rehype-highlight | Rich response rendering with syntax highlighting |

## Development

```bash
# Start dev server
npm run dev

# Run linter
npm run lint

# Push schema changes to the database
npm run db:push

# Open Prisma Studio to browse data
npm run db:studio
```

## Contributing

Contributions are welcome. To get started:

1. Fork the repo
2. Create a feature branch: `git checkout -b feat/my-feature`
3. Make your changes and commit: `git commit -m "Add my feature"`
4. Push to your fork and open a pull request

Please keep PRs focused on a single concern and include a clear description of what changes and why.

## License

This project is released under the [MIT License](LICENSE).
