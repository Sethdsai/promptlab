/**
 * Streaming Chat API Route
 *
 * POST /api/chat
 *
 * Accepts a chat request and streams the AI response using Vercel AI SDK's streamText.
 */

import { streamText } from "ai";
import { getProvider } from "@/lib/ai-providers";

// ─── Types ───────────────────────────────────────────────────────────────────

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface ChatRequest {
  messages: ChatMessage[];
  provider: string;
  model: string;
  temperature?: number;
  maxTokens?: number;
}

// ─── Route Handler ───────────────────────────────────────────────────────────

export async function POST(request: Request) {
  try {
    const body: ChatRequest = await request.json();

    // ── Validate required fields ──
    if (!body.messages || !Array.isArray(body.messages) || body.messages.length === 0) {
      return Response.json(
        { error: "messages is required and must be a non-empty array." },
        { status: 400 }
      );
    }

    if (!body.provider || typeof body.provider !== "string") {
      return Response.json(
        { error: "provider is required." },
        { status: 400 }
      );
    }

    if (!body.model || typeof body.model !== "string") {
      return Response.json(
        { error: "model is required." },
        { status: 400 }
      );
    }

    // ── Resolve provider ──
    let providerInstance;
    try {
      providerInstance = getProvider(body.provider, body.model);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to initialize provider.";
      return Response.json({ error: message }, { status: 400 });
    }

    // ── Stream the response ──
    const result = streamText({
      model: providerInstance.provider,
      messages: body.messages,
      temperature: body.temperature ?? 0.7,
      maxTokens: body.maxTokens ?? 2048,
    });

    // Build the data stream response and attach provider/model info headers
    const response = result.toDataStreamResponse();

    // Clone so we can add custom headers (toDataStreamResponse returns a
    // standard Response that we can augment)
    const headers = new Headers(response.headers);
    headers.set("x-provider", providerInstance.providerName);
    headers.set("x-model", providerInstance.modelName);
    headers.set("x-model-display-name", providerInstance.modelDisplayName);

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  } catch (err) {
    console.error("[Chat API] Error:", err);

    const message =
      err instanceof Error ? err.message : "An unexpected error occurred.";

    // If headers have already been sent (unlikely in POST JSON parse),
    // we still return a JSON error
    return Response.json(
      { error: message },
      { status: 500 }
    );
  }
}
