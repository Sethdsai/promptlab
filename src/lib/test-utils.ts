/**
 * PromptLab — Testing Utilities
 *
 * Mock data factories, API response validators, and streaming helpers
 * for development and testing across all PromptLab modules.
 *
 * Types are designed to align with the Prisma schema and API route responses.
 */

import { format } from "date-fns";

// ─── Type Definitions (mirror API/DB shapes) ────────────────────────────────

export type AIProvider =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "huggingface";

export interface Session {
  id: string;
  title: string;
  provider: AIProvider;
  model: string;
  messages: Message[];
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  model?: string;
  provider?: AIProvider;
  tokens?: number;
  latencyMs?: number;
  createdAt: string;
}

export interface BenchmarkRun {
  id: string;
  prompt: string;
  status: "pending" | "running" | "completed" | "failed";
  results: BenchmarkResult[];
  createdAt: string;
  completedAt?: string;
}

export interface BenchmarkResult {
  id: string;
  provider: AIProvider;
  model: string;
  response: string;
  tokens: number;
  latencyMs: number;
  error?: string;
  status: "success" | "error";
}

export interface LeaderboardStats {
  model: string;
  provider: AIProvider;
  totalRuns: number;
  avgTokens: number;
  avgLatencyMs: number;
  successRate: number;
  lastRunAt: string;
}

export interface LeaderboardResponse {
  stats: LeaderboardStats[];
  updatedAt: string;
}

export interface SessionsResponse {
  sessions: Session[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ChatStreamChunk {
  id: string;
  content: string;
  role: "assistant";
  model: string;
  provider: AIProvider;
  done: boolean;
}

// ─── ID Generator ────────────────────────────────────────────────────────────

let idCounter = 0;
const prefixes: Record<string, string> = {
  session: "sess",
  message: "msg",
  benchmark: "bench",
  result: "res",
};

function generateId(type: string): string {
  idCounter++;
  const prefix = prefixes[type] || "id";
  return `${prefix}_${Date.now().toString(36)}_${idCounter.toString(36)}`;
}

// ─── Mock Data Factories ────────────────────────────────────────────────────

const DEFAULT_PROVIDERS: AIProvider[] = [
  "openai",
  "anthropic",
  "google",
  "mistral",
  "huggingface",
];

const DEFAULT_MODELS: Record<AIProvider, string> = {
  openai: "gpt-4o",
  anthropic: "claude-sonnet-4-20250514",
  google: "gemini-2.5-pro",
  mistral: "mistral-large-latest",
  huggingface: "meta-llama/Llama-3-70b-chat-hf",
};

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export interface CreateMockSessionOptions {
  id?: string;
  title?: string;
  provider?: AIProvider;
  model?: string;
  messages?: Partial<Message>[];
  createdAt?: string;
  updatedAt?: string;
}

export function createMockSession(
  overrides: CreateMockSessionOptions = {}
): Session {
  const provider = overrides.provider || pickRandom(DEFAULT_PROVIDERS);
  const model = overrides.model || DEFAULT_MODELS[provider];
  const now = new Date().toISOString();

  return {
    id: overrides.id || generateId("session"),
    title: overrides.title || `Test Session ${randomBetween(1, 999)}`,
    provider,
    model,
    messages: (overrides.messages || []).map((m) => createMockMessage(m)),
    createdAt: overrides.createdAt || now,
    updatedAt: overrides.updatedAt || now,
  };
}

export interface CreateMockMessageOptions {
  id?: string;
  role?: Message["role"];
  content?: string;
  model?: string;
  provider?: AIProvider;
  tokens?: number;
  latencyMs?: number;
  createdAt?: string;
}

const SAMPLE_USER_MESSAGES = [
  "Explain quantum computing in simple terms.",
  "Write a Python function to sort a list of dictionaries by a key.",
  "What are the main differences between REST and GraphQL?",
  "Summarize the key points of machine learning.",
  "How do you optimize a SQL query that's running slow?",
];

const SAMPLE_ASSISTANT_RESPONSES = [
  "Quantum computing is a type of computation that harnesses the collective properties of quantum states, such as superposition, interference, and entanglement, to perform calculations. Unlike classical computers, which use bits that are either 0 or 1, quantum computers use quantum bits (qubits) that can exist in multiple states simultaneously.",
  "Here's a Python function to sort a list of dictionaries by a specified key:\n\n```python\nfrom operator import itemgetter\n\ndef sort_dicts(data, key):\n    return sorted(data, key=itemgetter(key))\n\n# Usage\nitems = [{'name': 'Alice', 'age': 30}, {'name': 'Bob', 'age': 25}]\nsorted_items = sort_dicts(items, 'age')\n```\n\nThis uses `itemgetter` for efficient key access.",
  "REST and GraphQL differ in several key ways:\n\n1. **Data Fetching**: REST uses multiple endpoints; GraphQL uses a single endpoint\n2. **Over-fetching**: REST often returns more data than needed; GraphQL returns exactly what's requested\n3. **Under-fetching**: REST may require multiple requests; GraphQL can fetch related data in one query\n4. **Type System**: GraphQL has a built-in schema; REST relies on documentation",
  "Machine learning key points:\n\n- **Supervised Learning**: Training with labeled data\n- **Unsupervised Learning**: Finding patterns in unlabeled data\n- **Reinforcement Learning**: Learning through rewards/penalties\n- **Neural Networks**: Inspired by biological neurons\n- **Feature Engineering**: Selecting the right input variables\n- **Model Evaluation**: Metrics like accuracy, precision, recall, F1",
  "SQL query optimization tips:\n\n1. Use `EXPLAIN` to analyze the query plan\n2. Add appropriate indexes on columns used in WHERE, JOIN, ORDER BY\n3. Avoid SELECT * — fetch only needed columns\n4. Use JOINs instead of subqueries when possible\n5. Consider query caching for frequently run queries\n6. Use LIMIT to avoid scanning entire tables",
];

export function createMockMessage(
  overrides: CreateMockMessageOptions = {}
): Message {
  const role = overrides.role || "user";
  const provider = overrides.provider || pickRandom(DEFAULT_PROVIDERS);
  const model = overrides.model || DEFAULT_MODELS[provider];
  const isAssistant = role === "assistant";

  return {
    id: overrides.id || generateId("message"),
    role,
    content:
      overrides.content ||
      (isAssistant
        ? pickRandom(SAMPLE_ASSISTANT_RESPONSES)
        : pickRandom(SAMPLE_USER_MESSAGES)),
    model: overrides.model || (isAssistant ? model : undefined),
    provider: overrides.provider || (isAssistant ? provider : undefined),
    tokens: overrides.tokens ?? (isAssistant ? randomBetween(50, 500) : undefined),
    latencyMs: overrides.latencyMs ?? (
      isAssistant ? randomBetween(200, 5000) : undefined
    ),
    createdAt: overrides.createdAt || new Date().toISOString(),
  };
}

export function createMockConversation(
  provider?: AIProvider,
  model?: string
): Message[] {
  const userMsg = createMockMessage({
    role: "user",
    provider: undefined,
    model: undefined,
  });
  const assistantMsg = createMockMessage({
    role: "assistant",
    provider,
    model,
  });
  return [userMsg, assistantMsg];
}

export interface CreateMockBenchmarkRunOptions {
  id?: string;
  prompt?: string;
  status?: BenchmarkRun["status"];
  results?: Partial<BenchmarkResult>[];
  providerCount?: number;
  createdAt?: string;
  completedAt?: string;
}

export function createMockBenchmarkRun(
  overrides: CreateMockBenchmarkRunOptions = {}
): BenchmarkRun {
  const providerCount = overrides.providerCount || DEFAULT_PROVIDERS.length;
  const providers = DEFAULT_PROVIDERS.slice(0, providerCount);
  const status = overrides.status || pickRandom(["completed", "running"]);
  const now = new Date().toISOString();

  const results: BenchmarkResult[] =
    (overrides.results
      ? overrides.results.map((r) => createMockBenchmarkResult(r))
      : null) ||
    providers.map((provider) => createMockBenchmarkResult({ provider }));

  return {
    id: overrides.id || generateId("benchmark"),
    prompt:
      overrides.prompt || "Explain the concept of recursion in programming.",
    status,
    results,
    createdAt: overrides.createdAt || now,
    completedAt:
      overrides.completedAt ||
      (status === "completed" ? now : undefined),
  };
}

export interface CreateMockBenchmarkResultOptions {
  id?: string;
  provider?: AIProvider;
  model?: string;
  response?: string;
  tokens?: number;
  latencyMs?: number;
  error?: string;
  status?: BenchmarkResult["status"];
}

export function createMockBenchmarkResult(
  overrides: CreateMockBenchmarkResultOptions = {}
): BenchmarkResult {
  const provider = overrides.provider || pickRandom(DEFAULT_PROVIDERS);
  const model = overrides.model || DEFAULT_MODELS[provider];
  const isError = overrides.status === "error";

  return {
    id: overrides.id || generateId("result"),
    provider,
    model,
    response:
      overrides.response || (isError ? "" : pickRandom(SAMPLE_ASSISTANT_RESPONSES)),
    tokens: overrides.tokens ?? (isError ? 0 : randomBetween(50, 500)),
    latencyMs: overrides.latencyMs ?? randomBetween(200, 8000),
    error: overrides.error || (isError ? "Rate limit exceeded" : undefined),
    status: overrides.status || "success",
  };
}

export interface CreateMockLeaderboardStatsOptions {
  model?: string;
  provider?: AIProvider;
  totalRuns?: number;
  avgTokens?: number;
  avgLatencyMs?: number;
  successRate?: number;
  lastRunAt?: string;
}

export function createMockLeaderboardStats(
  overrides: CreateMockLeaderboardStatsOptions = {}
): LeaderboardStats {
  const provider = overrides.provider || pickRandom(DEFAULT_PROVIDERS);
  const totalRuns = overrides.totalRuns || randomBetween(5, 100);

  return {
    model: overrides.model || DEFAULT_MODELS[provider],
    provider,
    totalRuns,
    avgTokens: overrides.avgTokens || randomBetween(80, 400),
    avgLatencyMs: overrides.avgLatencyMs || randomBetween(300, 4000),
    successRate:
      overrides.successRate ?? Math.round(
        (randomBetween(85, 100) / 100) * 100
      ) / 100,
    lastRunAt: overrides.lastRunAt || format(new Date(), "yyyy-MM-dd'T'HH:mm:ss"),
  };
}

export function createMockLeaderboardResponse(
  count?: number
): LeaderboardResponse {
  const stats = DEFAULT_PROVIDERS.map((provider) =>
    createMockLeaderboardStats({ provider })
  );

  return {
    stats: stats.slice(0, count || stats.length),
    updatedAt: new Date().toISOString(),
  };
}

export function createMockSessionsResponse(
  count: number = 10,
  page: number = 1,
  limit: number = 20
): SessionsResponse {
  const sessions = Array.from({ length: count }, () => {
    const provider = pickRandom(DEFAULT_PROVIDERS);
    const session = createMockSession({
      provider,
      messages: createMockConversation(provider).map((m) => ({
        role: m.role,
        content: m.content,
      })),
    });
    return session;
  });

  return {
    sessions,
    total: sessions.length,
    page,
    limit,
    totalPages: Math.ceil(sessions.length / limit),
  };
}

// ─── API Response Validators ────────────────────────────────────────────────

export interface ValidationError {
  field: string;
  message: string;
  value?: unknown;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

function addError(
  errors: ValidationError[],
  field: string,
  message: string,
  value?: unknown
): void {
  errors.push({ field, message, value });
}

export function validateSessionResponse(
  data: unknown
): ValidationResult {
  const errors: ValidationError[] = [];

  if (!data || typeof data !== "object") {
    addError(errors, "root", "Response must be an object", data);
    return { valid: false, errors };
  }

  const obj = data as Record<string, unknown>;

  // Validate sessions array
  if (!Array.isArray(obj.sessions)) {
    addError(errors, "sessions", "sessions must be an array", obj.sessions);
  } else {
    obj.sessions.forEach((session: unknown, index: number) => {
      if (!session || typeof session !== "object") {
        addError(
          errors,
          `sessions[${index}]`,
          "Session must be an object",
          session
        );
        return;
      }

      const s = session as Record<string, unknown>;

      if (typeof s.id !== "string" || s.id.length === 0) {
        addError(errors, `sessions[${index}].id`, "id must be a non-empty string", s.id);
      }
      if (typeof s.title !== "string" || s.title.length === 0) {
        addError(errors, `sessions[${index}].title`, "title must be a non-empty string", s.title);
      }
      if (typeof s.provider !== "string") {
        addError(errors, `sessions[${index}].provider`, "provider must be a string", s.provider);
      }
      if (typeof s.model !== "string") {
        addError(errors, `sessions[${index}].model`, "model must be a string", s.model);
      }
      if (!Array.isArray(s.messages)) {
        addError(errors, `sessions[${index}].messages`, "messages must be an array", s.messages);
      }
    });
  }

  // Validate total
  if (typeof obj.total !== "number" || obj.total < 0) {
    addError(errors, "total", "total must be a non-negative number", obj.total);
  }

  // Validate pagination fields
  if (typeof obj.page !== "number" || obj.page < 1) {
    addError(errors, "page", "page must be a positive number", obj.page);
  }
  if (typeof obj.limit !== "number" || obj.limit < 1) {
    addError(errors, "limit", "limit must be a positive number", obj.limit);
  }
  if (typeof obj.totalPages !== "number" || obj.totalPages < 0) {
    addError(errors, "totalPages", "totalPages must be a non-negative number", obj.totalPages);
  }

  return { valid: errors.length === 0, errors };
}

export function validateBenchmarkResponse(
  data: unknown
): ValidationResult {
  const errors: ValidationError[] = [];

  if (!data || typeof data !== "object") {
    addError(errors, "root", "Response must be an object", data);
    return { valid: false, errors };
  }

  const obj = data as Record<string, unknown>;

  // Validate top-level benchmark response fields (matches POST /api/benchmark)
  if (typeof obj.prompt !== "string" || obj.prompt.length === 0) {
    addError(errors, "prompt", "prompt must be a non-empty string", obj.prompt);
  }

  if (typeof obj.timestamp !== "string") {
    addError(errors, "timestamp", "timestamp must be an ISO string", obj.timestamp);
  }

  if (typeof obj.totalLatencyMs !== "number" || obj.totalLatencyMs < 0) {
    addError(errors, "totalLatencyMs", "totalLatencyMs must be a non-negative number", obj.totalLatencyMs);
  }

  if (!Array.isArray(obj.results)) {
    addError(errors, "results", "results must be an array", obj.results);
  } else {
    (obj.results as unknown[]).forEach((result: unknown, index: number) => {
      if (!result || typeof result !== "object") {
        addError(
          errors,
          `results[${index}]`,
          "Result must be an object",
          result
        );
        return;
      }

      const r = result as Record<string, unknown>;

      if (typeof r.provider !== "string") {
        addError(errors, `results[${index}].provider`, "provider must be a string", r.provider);
      }
      if (typeof r.model !== "string") {
        addError(errors, `results[${index}].model`, "model must be a string", r.model);
      }
      if (typeof r.response !== "string") {
        addError(errors, `results[${index}].response`, "response must be a string", r.response);
      }
      if (typeof r.latencyMs !== "number" || r.latencyMs < 0) {
        addError(
          errors,
          `results[${index}].latencyMs`,
          "latencyMs must be a non-negative number",
          r.latencyMs
        );
      }
      // Validate tokenUsage sub-object
      if (!r.tokenUsage || typeof r.tokenUsage !== "object") {
        addError(errors, `results[${index}].tokenUsage`, "tokenUsage must be an object", r.tokenUsage);
      } else {
        const t = r.tokenUsage as Record<string, unknown>;
        if (typeof t.promptTokens !== "number") {
          addError(errors, `results[${index}].tokenUsage.promptTokens`, "promptTokens must be a number", t.promptTokens);
        }
        if (typeof t.completionTokens !== "number") {
          addError(errors, `results[${index}].tokenUsage.completionTokens`, "completionTokens must be a number", t.completionTokens);
        }
        if (typeof t.totalTokens !== "number") {
          addError(errors, `results[${index}].tokenUsage.totalTokens`, "totalTokens must be a number", t.totalTokens);
        }
      }
    });
  }

  return { valid: errors.length === 0, errors };
}

export function validateLeaderboardResponse(
  data: unknown
): ValidationResult {
  const errors: ValidationError[] = [];

  if (!data || typeof data !== "object") {
    addError(errors, "root", "Response must be an object", data);
    return { valid: false, errors };
  }

  const obj = data as Record<string, unknown>;

  // Validate overview section
  if (!obj.overview || typeof obj.overview !== "object") {
    addError(errors, "overview", "overview must be an object", obj.overview);
  } else {
    const o = obj.overview as Record<string, unknown>;
    if (typeof o.totalSessions !== "number") {
      addError(errors, "overview.totalSessions", "totalSessions must be a number", o.totalSessions);
    }
    if (typeof o.totalMessages !== "number") {
      addError(errors, "overview.totalMessages", "totalMessages must be a number", o.totalMessages);
    }
    if (typeof o.totalBenchmarks !== "number") {
      addError(errors, "overview.totalBenchmarks", "totalBenchmarks must be a number", o.totalBenchmarks);
    }
  }

  // Validate averageLatencyByProvider array
  if (!Array.isArray(obj.averageLatencyByProvider)) {
    addError(errors, "averageLatencyByProvider", "averageLatencyByProvider must be an array", obj.averageLatencyByProvider);
  } else {
    (obj.averageLatencyByProvider as unknown[]).forEach((item: unknown, index: number) => {
      if (!item || typeof item !== "object") {
        addError(errors, `averageLatencyByProvider[${index}]`, "Item must be an object", item);
        return;
      }
      const s = item as Record<string, unknown>;
      if (typeof s.provider !== "string") {
        addError(errors, `averageLatencyByProvider[${index}].provider`, "provider must be a string", s.provider);
      }
      if (typeof s.avgLatencyMs !== "number") {
        addError(errors, `averageLatencyByProvider[${index}].avgLatencyMs`, "avgLatencyMs must be a number", s.avgLatencyMs);
      }
      if (typeof s.totalRuns !== "number") {
        addError(errors, `averageLatencyByProvider[${index}].totalRuns`, "totalRuns must be a number", s.totalRuns);
      }
    });
  }

  // Validate mostUsedModels array
  if (!Array.isArray(obj.mostUsedModels)) {
    addError(errors, "mostUsedModels", "mostUsedModels must be an array", obj.mostUsedModels);
  }

  // Validate topRatedResponses array
  if (!Array.isArray(obj.topRatedResponses)) {
    addError(errors, "topRatedResponses", "topRatedResponses must be an array", obj.topRatedResponses);
  }

  // Validate activityLast7Days array
  if (!Array.isArray(obj.activityLast7Days)) {
    addError(errors, "activityLast7Days", "activityLast7Days must be an array", obj.activityLast7Days);
  }

  // Validate generatedAt timestamp
  if (typeof obj.generatedAt !== "string") {
    addError(errors, "generatedAt", "generatedAt must be an ISO string", obj.generatedAt);
  }

  return { valid: errors.length === 0, errors };
}

// ─── Streaming Mock ─────────────────────────────────────────────────────────

/**
 * Simulates a streaming chat response for testing.
 * Yields ChatStreamChunk objects at realistic intervals.
 *
 * @param options - Configuration for the mock stream
 * @returns An async generator yielding ChatStreamChunk objects
 */
export interface MockStreamOptions {
  text?: string;
  model?: string;
  provider?: AIProvider;
  chunkDelayMs?: number;
  chunkSize?: number;
}

export async function* mockStreamingResponse(
  options: MockStreamOptions = {}
): AsyncGenerator<ChatStreamChunk> {
  const {
    text = "This is a mock streaming response from the AI model. It simulates how tokens arrive in real-time from the API.",
    model = "gpt-4o",
    provider = "openai",
    chunkDelayMs = 30,
    chunkSize = 5,
  } = options;

  const id = generateId("message");
  const words = text.split(" ");
  let position = 0;

  for (let i = 0; i < words.length; i += chunkSize) {
    const chunk = words.slice(i, i + chunkSize).join(" ");
    position += chunk.length;

    const isDone = i + chunkSize >= words.length;

    await new Promise((resolve) =>
      setTimeout(resolve, chunkDelayMs + Math.random() * 20)
    );

    yield {
      id,
      content: (i === 0 ? "" : " ") + chunk + (isDone ? "" : ""),
      role: "assistant",
      model,
      provider,
      done: isDone,
    };
  }
}

/**
 * Creates a ReadableStream from a mock streaming response.
 * Useful for testing fetch-based streaming consumers.
 */
export function createMockReadableStream(
  options: MockStreamOptions = {}
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const chunk of mockStreamingResponse(options)) {
          const data = `data: ${JSON.stringify(chunk)}\n\n`;
          controller.enqueue(encoder.encode(data));
        }
        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        controller.close();
      } catch (error) {
        controller.error(error);
      }
    },
  });
}

/**
 * Consumes a streaming response and collects all chunks into a single string.
 * Useful for testing that stream consumption works correctly.
 */
export async function collectStreamContent(
  stream: AsyncIterable<ChatStreamChunk>
): Promise<string> {
  let fullContent = "";
  for await (const chunk of stream) {
    fullContent += chunk.content;
  }
  return fullContent;
}

// ─── Assertion Helpers ──────────────────────────────────────────────────────

export function assertDefined<T>(
  value: T | undefined | null,
  name: string
): T {
  if (value === undefined || value === null) {
    throw new Error(`Assertion failed: ${name} is ${value}`);
  }
  return value;
}

export function assertType<T>(
  value: unknown,
  type: "string" | "number" | "boolean" | "object",
  name: string
): asserts value is T {
  if (typeof value !== type) {
    throw new Error(
      `Assertion failed: ${name} expected ${type}, got ${typeof value}`
    );
  }
}
