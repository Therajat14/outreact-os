import type { AIProvider, AIProviderType } from "@repo/contracts";
import { PROVIDER_MAP, modelCosts } from "@repo/contracts";
import { decryptSecret } from "./security.js";
import { logger } from "./logger.js";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatResult {
  content: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  estimatedCost: number;
}

export type StoredProvider = Omit<AIProvider, "availableModels"> & {
  apiKeyEncrypted: string;
};

type OpenAICompatShape = {
  choices: { message?: { content?: string | null } }[];
  usage?: { prompt_tokens?: number; completion_tokens?: number };
};
type AnthropicShape = {
  content: { type: string; text?: string }[];
  usage?: { input_tokens?: number; output_tokens?: number };
};
type GeminiShape = {
  candidates?: { content: { parts: { text?: string }[] } }[];
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
};

const ANTHROPIC_VERSION = "2023-06-01";

function maskedForLog(provider: StoredProvider): string {
  return `${provider.type}/${provider.selectedModel}`;
}

function estimateCost(
  type: AIProviderType,
  model: string,
  inputTokens: number,
  outputTokens: number,
): number {
  const costs = modelCosts(type, model);
  if (costs.inputCostPer1k === null || costs.outputCostPer1k === null) return 0;
  return (
    (inputTokens / 1000) * costs.inputCostPer1k +
    (outputTokens / 1000) * costs.outputCostPer1k
  );
}

async function request<T>(
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    const body = (await res.json().catch(() => ({}))) as T & {
      error?: { message?: string };
    };
    if (!res.ok) {
      const message =
        body?.error?.message ?? `HTTP ${res.status} from provider`;
      throw new Error(message);
    }
    return body;
  } finally {
    clearTimeout(timer);
  }
}

function systemPrompt(messages: ChatMessage[]): string | null {
  const system = messages
    .filter((m) => m.role === "system")
    .map((m) => m.content)
    .join("\n");
  return system || null;
}

function conversationalMessages(
  messages: ChatMessage[],
): { role: string; content: string }[] {
  return messages.filter((m) => m.role !== "system");
}

async function callProvider(
  provider: StoredProvider,
  messages: ChatMessage[],
  timeoutMs: number,
): Promise<ChatResult> {
  const meta = PROVIDER_MAP[provider.type];
  const apiKey = decryptSecret(provider.apiKeyEncrypted);

  if (provider.type === "anthropic") {
    const body = {
      model: provider.selectedModel,
      max_tokens: 2048,
      system: systemPrompt(messages) ?? undefined,
      messages: conversationalMessages(messages),
    };
    const data = await request<AnthropicShape>(
      `${meta.endpoint}/messages`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": ANTHROPIC_VERSION,
        },
        body: JSON.stringify(body),
      },
      timeoutMs,
    );
    const content = (data.content ?? []).map((c) => c.text ?? "").join("");
    const inputTokens = data.usage?.input_tokens ?? content.length / 4;
    const outputTokens = data.usage?.output_tokens ?? content.length / 4;
    return {
      content,
      model: provider.selectedModel!,
      inputTokens: Math.round(inputTokens),
      outputTokens: Math.round(outputTokens),
      totalTokens: Math.round(inputTokens + outputTokens),
      estimatedCost: estimateCost(
        provider.type,
        provider.selectedModel!,
        Math.round(inputTokens),
        Math.round(outputTokens),
      ),
    };
  }

  if (provider.type === "gemini") {
    const body = {
      system_instruction: systemPrompt(messages)
        ? { parts: [{ text: systemPrompt(messages) }] }
        : undefined,
      contents: conversationalMessages(messages).map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      })),
      generationConfig: { temperature: 0.7, maxOutputTokens: 2048 },
    };
    const url = `${meta.endpoint}/models/${provider.selectedModel}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const data = await request<GeminiShape>(
      url,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      },
      timeoutMs,
    );
    const content = (data.candidates?.[0]?.content?.parts ?? [])
      .map((p) => p.text ?? "")
      .join("");
    const inputTokens =
      data.usageMetadata?.promptTokenCount ?? content.length / 4;
    const outputTokens =
      data.usageMetadata?.candidatesTokenCount ?? content.length / 4;
    return {
      content,
      model: provider.selectedModel!,
      inputTokens: Math.round(inputTokens),
      outputTokens: Math.round(outputTokens),
      totalTokens: Math.round(inputTokens + outputTokens),
      estimatedCost: estimateCost(
        provider.type,
        provider.selectedModel!,
        Math.round(inputTokens),
        Math.round(outputTokens),
      ),
    };
  }

  const body = {
    model: provider.selectedModel,
    messages,
    max_tokens: 2048,
    temperature: 0.7,
  };
  const data = await request<OpenAICompatShape>(
    `${meta.endpoint}/chat/completions`,
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    },
    timeoutMs,
  );
  const content = data.choices?.[0]?.message?.content ?? "";
  const rawInput = data.usage?.prompt_tokens ?? content.length / 4;
  const rawOutput = data.usage?.completion_tokens ?? content.length / 4;
  return {
    content,
    model: provider.selectedModel!,
    inputTokens: Math.round(rawInput),
    outputTokens: Math.round(rawOutput),
    totalTokens: Math.round(rawInput + rawOutput),
    estimatedCost: estimateCost(
      provider.type,
      provider.selectedModel!,
      Math.round(rawInput),
      Math.round(rawOutput),
    ),
  };
}

export async function chat(
  provider: StoredProvider,
  messages: ChatMessage[],
  timeoutMs = 60000,
): Promise<ChatResult> {
  try {
    return await callProvider(provider, messages, timeoutMs);
  } catch (error) {
    logger.warn(
      {
        provider: maskedForLog(provider),
        error: error instanceof Error ? error.message : String(error),
      },
      "AI call failed",
    );
    throw error;
  }
}

export async function testProviderConnection(
  provider: StoredProvider,
  timeoutMs = 15000,
): Promise<{ ok: boolean; message: string }> {
  try {
    const result = await callProvider(
      provider,
      [{ role: "user", content: "Reply with exactly the word: OK" }],
      timeoutMs,
    );
    const ok =
      result.content.trim().toUpperCase().startsWith("OK") ||
      result.content.trim().length > 0;
    return {
      ok,
      message: ok
        ? `Connected. Model ${provider.selectedModel} responded.`
        : "Provider responded, but content was unexpected.",
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { ok: false, message };
  }
}
