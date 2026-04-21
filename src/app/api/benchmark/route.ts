/**
 * Parallel Benchmark API Route
 *
 * POST /api/benchmark
 *
 * Runs a single prompt across multiple provider/model combos in parallel,
 * collecting latency, first-token-time, token usage, and response text
 * for side-by-side comparison.
 */

import { generateText } from "ai";
import { getProvider } from "@/lib/ai-providers";

// ─── Types ───────────────────────────────────────────────────────────────────

interface BenchmarkTarget {
  provider: string;
  model: string;
}

interface BenchmarkRequest {
  prompt: string;
  providers: BenchmarkTarget[];
  temperature?: number;
  maxTokens?: number;
}

interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

interface BenchmarkResultItem {
  provider: string;
  model: string;
  modelDisplayName: string;
  response: string;
  latencyMs: number;
  firstTokenMs: number | null;
  tokenUsage: TokenUsage;
  error: string | null;
  finishReason: string | null;
}

interface BenchmarkResponse {
  prompt: string;
  timestamp: string;
  results: BenchmarkResultItem[];
  totalLatencyMs: number;
}

// ─── Per-Provider Runner ─────────────────────────────────────────────────────

/**
 * Run a single benchmark against one provider/model pair.
 * Measures wall-clock latency and approximates first-token time using
 * generateText (which gives us total time; we note first-token as null
 * for non-streaming calls but still useful for comparison).
 */
async function runSingleBenchmark(
  target: BenchmarkTarget,
  prompt: string,
  temperature: number,
  maxTokens: number
): Promise<BenchmarkResultItem> {
  const startTime = performance.now();

  try {
    const instance = getProvider(target.provider, target.model);

    const result = await generateText({
      model: instance.provider,
      messages: [{ role: "user", content: prompt }],
      temperature,
      maxTokens,
    });

    const endTime = performance.now();
    const latencyMs = Math.round(endTime - startTime);

    return {
      provider: target.provider,
      model: target.model,
      modelDisplayName: instance.modelDisplayName,
      response: result.text,
      latencyMs,
      firstTokenMs: null, // generateText doesn't stream, so we can't measure first-token time
      tokenUsage: {
        promptTokens: result.usage.promptTokens ?? 0,
        completionTokens: result.usage.completionTokens ?? 0,
        totalTokens: result.usage.promptTokens + result.usage.completionTokens,
      },
      error: null,
      finishReason: result.finishReason ?? null,
    };
  } catch (err) {
    const endTime = performance.now();
    const latencyMs = Math.round(endTime - startTime);

    return {
      provider: target.provider,
      model: target.model,
      modelDisplayName: target.model,
      response: "",
      latencyMs,
      firstTokenMs: null,
      tokenUsage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
      error: err instanceof Error ? err.message : "Unknown error",
      finishReason: null,
    };
  }
}

// ─── Route Handler ───────────────────────────────────────────────────────────

export async function POST(request: Request) {
  try {
    const body: BenchmarkRequest = await request.json();

    // ── Validate required fields ──
    if (!body.prompt || typeof body.prompt !== "string") {
      return Response.json(
        { error: "prompt is required and must be a string." },
        { status: 400 }
      );
    }

    if (!body.providers || !Array.isArray(body.providers) || body.providers.length === 0) {
      return Response.json(
        { error: "providers is required and must be a non-empty array of { provider, model } objects." },
        { status: 400 }
      );
    }

    if (body.providers.length > 10) {
      return Response.json(
        { error: "Maximum 10 providers can be benchmarked in parallel." },
        { status: 400 }
      );
    }

    // Validate each provider entry
    for (const p of body.providers) {
      if (!p.provider || typeof p.provider !== "string") {
        return Response.json(
          { error: "Each provider entry must have a 'provider' string field." },
          { status: 400 }
        );
      }
      if (!p.model || typeof p.model !== "string") {
        return Response.json(
          { error: "Each provider entry must have a 'model' string field." },
          { status: 400 }
        );
      }
    }

    const temperature = body.temperature ?? 0.7;
    const maxTokens = body.maxTokens ?? 1024;
    const benchmarkStart = performance.now();

    // ── Run all benchmarks in parallel ──
    const results = await Promise.all(
      body.providers.map((target) =>
        runSingleBenchmark(target, body.prompt, temperature, maxTokens)
      )
    );

    const totalLatencyMs = Math.round(performance.now() - benchmarkStart);

    const response: BenchmarkResponse = {
      prompt: body.prompt,
      timestamp: new Date().toISOString(),
      results,
      totalLatencyMs,
    };

    return Response.json(response);
  } catch (err) {
    console.error("[Benchmark API] Error:", err);

    const message =
      err instanceof Error ? err.message : "An unexpected error occurred.";

    return Response.json({ error: message }, { status: 500 });
  }
}
