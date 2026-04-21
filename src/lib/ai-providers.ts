/**
 * AI Provider Configuration Factory
 *
 * Central registry for all supported AI providers and their models.
 * Uses the Vercel AI SDK (@ai-sdk/*) for unified provider interfaces.
 */

import { createOpenAI } from "@ai-sdk/openai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createMistral } from "@ai-sdk/mistral";
import type { LanguageModelV1 } from "ai";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ProviderModel {
  id: string;
  name: string;
  description: string;
}

export interface ProviderConfig {
  name: string;
  displayName: string;
  description: string;
  models: ProviderModel[];
  envKey: string;
}

export interface ProviderInstance {
  provider: LanguageModelV1;
  providerName: string;
  modelName: string;
  modelDisplayName: string;
}

// ─── Supported Providers Registry ────────────────────────────────────────────

export const SUPPORTED_PROVIDERS: ProviderConfig[] = [
  {
    name: "openai",
    displayName: "OpenAI",
    description: "GPT series models from OpenAI",
    envKey: "OPENAI_API_KEY",
    models: [
      {
        id: "gpt-4o",
        name: "GPT-4o",
        description: "Most capable GPT-4o model for complex tasks",
      },
      {
        id: "gpt-4o-mini",
        name: "GPT-4o Mini",
        description: "Fast and affordable model for simple tasks",
      },
      {
        id: "gpt-3.5-turbo",
        name: "GPT-3.5 Turbo",
        description: "Legacy fast model for straightforward tasks",
      },
    ],
  },
  {
    name: "anthropic",
    displayName: "Anthropic",
    description: "Claude series models from Anthropic",
    envKey: "ANTHROPIC_API_KEY",
    models: [
      {
        id: "claude-sonnet-4-20250514",
        name: "Claude Sonnet 4",
        description: "Best balance of intelligence and speed",
      },
      {
        id: "claude-haiku-4-20250414",
        name: "Claude Haiku 4",
        description: "Fast and cost-effective model",
      },
    ],
  },
  {
    name: "google",
    displayName: "Google",
    description: "Gemini series models from Google DeepMind",
    envKey: "GOOGLE_GENERATIVE_AI_API_KEY",
    models: [
      {
        id: "gemini-2.5-pro",
        name: "Gemini 2.5 Pro",
        description: "Most capable Gemini model for complex reasoning",
      },
      {
        id: "gemini-2.0-flash",
        name: "Gemini 2.0 Flash",
        description: "Fast and efficient model for everyday tasks",
      },
    ],
  },
  {
    name: "mistral",
    displayName: "Mistral",
    description: "Mistral AI models",
    envKey: "MISTRAL_API_KEY",
    models: [
      {
        id: "mistral-large-latest",
        name: "Mistral Large",
        description: "Most capable Mistral model for complex tasks",
      },
      {
        id: "mistral-small-latest",
        name: "Mistral Small",
        description: "Fast and cost-effective model",
      },
    ],
  },
  {
    name: "huggingface",
    displayName: "HuggingFace",
    description:
      "Open-source models via HuggingFace Inference API (OpenAI-compatible)",
    envKey: "HUGGINGFACE_API_KEY",
    models: [
      {
        id: "meta-llama/Llama-3.3-70B-Instruct",
        name: "Llama 3.3 70B",
        description: "Meta's flagship open-source model",
      },
      {
        id: "mistralai/Mixtral-8x7B-Instruct-v0.1",
        name: "Mixtral 8x7B",
        description: "Mistral's mixture-of-experts open model",
      },
      {
        id: "HuggingFaceH4/zephyr-7b-beta",
        name: "Zephyr 7B",
        description: "Fast lightweight model for simple tasks",
      },
    ],
  },
];

// ─── API Key Check ───────────────────────────────────────────────────────────

/**
 * Check if an API key is available for a given provider.
 * Returns the key if found, or a descriptive error message.
 */
function getEnvKey(providerName: string): string | null {
  const provider = SUPPORTED_PROVIDERS.find((p) => p.name === providerName);
  if (!provider) return null;
  return process.env[provider.envKey] ?? null;
}

// ─── Provider Factory ────────────────────────────────────────────────────────

/**
 * Get a configured AI SDK LanguageModelV1 instance for the given provider and model.
 *
 * @throws Error with a helpful message if the provider is unknown or the API key is missing.
 */
export function getProvider(
  providerName: string,
  modelId: string
): ProviderInstance {
  const providerConfig = SUPPORTED_PROVIDERS.find(
    (p) => p.name === providerName
  );

  if (!providerConfig) {
    const validProviders = SUPPORTED_PROVIDERS.map((p) => p.name).join(", ");
    throw new Error(
      `Unknown provider: "${providerName}". Supported providers: ${validProviders}`
    );
  }

  const modelConfig = providerConfig.models.find((m) => m.id === modelId);

  if (!modelConfig) {
    const validModels = providerConfig.models.map((m) => m.id).join(", ");
    throw new Error(
      `Unknown model "${modelId}" for provider "${providerName}". Supported models: ${validModels}`
    );
  }

  const apiKey = process.env[providerConfig.envKey];

  if (!apiKey) {
    throw new Error(
      `Missing API key for ${providerConfig.displayName}. ` +
        `Please set the ${providerConfig.envKey} environment variable.`
    );
  }

  let provider: LanguageModelV1;

  switch (providerName) {
    case "openai": {
      const openai = createOpenAI({ apiKey });
      provider = openai(modelId);
      break;
    }

    case "anthropic": {
      const anthropic = createAnthropic({ apiKey });
      provider = anthropic(modelId);
      break;
    }

    case "google": {
      const google = createGoogleGenerativeAI({ apiKey });
      provider = google(modelId);
      break;
    }

    case "mistral": {
      const mistral = createMistral({ apiKey });
      provider = mistral(modelId);
      break;
    }

    case "huggingface": {
      const hfOpenai = createOpenAI({
        apiKey,
        baseURL: "https://api-inference.huggingface.co/v1",
      });
      provider = hfOpenai(modelId);
      break;
    }

    default: {
      throw new Error(`Provider "${providerName}" is not implemented.`);
    }
  }

  return {
    provider,
    providerName,
    modelName: modelId,
    modelDisplayName: modelConfig.name,
  };
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Check which providers have their API keys configured.
 */
export function getAvailableProviders(): ProviderConfig[] {
  return SUPPORTED_PROVIDERS.filter((p) => !!process.env[p.envKey]);
}

/**
 * Get a flat list of all model IDs across all providers (for reference).
 */
export function getAllModelIds(): string[] {
  return SUPPORTED_PROVIDERS.flatMap((p) => p.models.map((m) => m.id));
}

/**
 * Look up provider config by name.
 */
export function getProviderConfig(
  providerName: string
): ProviderConfig | undefined {
  return SUPPORTED_PROVIDERS.find((p) => p.name === providerName);
}
