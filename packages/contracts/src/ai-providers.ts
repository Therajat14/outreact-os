// ============================================================
// AI provider catalog (BYOK).
// Single source of truth for supported LLM providers:
// endpoint, key prefix, available models, and cost per 1k tokens.
// ============================================================

import type { AIProviderType, AIModel } from './types.js';

export interface ProviderModelDef {
  id: string;
  name: string;
  label: string;
  contextWindow: number;
  inputCostPer1k: number | null; // USD per 1k input tokens
  outputCostPer1k: number | null; // USD per 1k output tokens
  isDefault: boolean;
}

export interface AIProviderMeta {
  type: AIProviderType;
  displayName: string;
  keyPrefix: string;
  endpoint: string;
  docsUrl: string;
  color: string;
  models: ProviderModelDef[];
}

export const PROVIDER_CATALOG: AIProviderMeta[] = [
  {
    type: 'openai',
    displayName: 'OpenAI',
    keyPrefix: 'sk-',
    endpoint: 'https://api.openai.com/v1',
    docsUrl: 'https://platform.openai.com/api-keys',
    color: '#10a37f',
    models: [
      {
        id: 'openai/gpt-4o',
        name: 'gpt-4o',
        label: 'GPT-4o',
        contextWindow: 128000,
        inputCostPer1k: 0.0025,
        outputCostPer1k: 0.01,
        isDefault: true,
      },
      {
        id: 'openai/gpt-4o-mini',
        name: 'gpt-4o-mini',
        label: 'GPT-4o Mini',
        contextWindow: 128000,
        inputCostPer1k: 0.00015,
        outputCostPer1k: 0.0006,
        isDefault: false,
      },
    ],
  },
  {
    type: 'anthropic',
    displayName: 'Anthropic',
    keyPrefix: 'sk-ant-',
    endpoint: 'https://api.anthropic.com/v1',
    docsUrl: 'https://console.anthropic.com/keys',
    color: '#d97757',
    models: [
      {
        id: 'anthropic/claude-3-5-sonnet-20241022',
        name: 'claude-3-5-sonnet-20241022',
        label: 'Claude 3.5 Sonnet',
        contextWindow: 200000,
        inputCostPer1k: 0.003,
        outputCostPer1k: 0.015,
        isDefault: true,
      },
      {
        id: 'anthropic/claude-3-5-haiku-20241022',
        name: 'claude-3-5-haiku-20241022',
        label: 'Claude 3.5 Haiku',
        contextWindow: 200000,
        inputCostPer1k: 0.0008,
        outputCostPer1k: 0.004,
        isDefault: false,
      },
    ],
  },
  {
    type: 'gemini',
    displayName: 'Google Gemini',
    keyPrefix: 'AIza',
    endpoint: 'https://generativelanguage.googleapis.com/v1beta',
    docsUrl: 'https://aistudio.google.com/app/apikey',
    color: '#4285f4',
    models: [
      {
        id: 'gemini/gemini-1.5-pro',
        name: 'gemini-1.5-pro',
        label: 'Gemini 1.5 Pro',
        contextWindow: 2000000,
        inputCostPer1k: 0.00125,
        outputCostPer1k: 0.005,
        isDefault: true,
      },
      {
        id: 'gemini/gemini-1.5-flash',
        name: 'gemini-1.5-flash',
        label: 'Gemini 1.5 Flash',
        contextWindow: 1000000,
        inputCostPer1k: 0.0000375,
        outputCostPer1k: 0.00015,
        isDefault: false,
      },
    ],
  },
  {
    type: 'groq',
    displayName: 'Groq',
    keyPrefix: 'gsk_',
    endpoint: 'https://api.groq.com/openai/v1',
    docsUrl: 'https://console.groq.com/keys',
    color: '#f55036',
    models: [
      {
        id: 'groq/llama-3.3-70b-versatile',
        name: 'llama-3.3-70b-versatile',
        label: 'Llama 3.3 70B',
        contextWindow: 128000,
        inputCostPer1k: 0.00059,
        outputCostPer1k: 0.00079,
        isDefault: true,
      },
      {
        id: 'groq/llama-3.1-8b-instant',
        name: 'llama-3.1-8b-instant',
        label: 'Llama 3.1 8B',
        contextWindow: 128000,
        inputCostPer1k: 0.00005,
        outputCostPer1k: 0.00008,
        isDefault: false,
      },
    ],
  },
  {
    type: 'deepseek',
    displayName: 'DeepSeek',
    keyPrefix: 'sk-',
    endpoint: 'https://api.deepseek.com',
    docsUrl: 'https://platform.deepseek.com/api_keys',
    color: '#4d6bfe',
    models: [
      {
        id: 'deepseek/deepseek-chat',
        name: 'deepseek-chat',
        label: 'DeepSeek Chat',
        contextWindow: 64000,
        inputCostPer1k: 0.00027,
        outputCostPer1k: 0.0011,
        isDefault: true,
      },
      {
        id: 'deepseek/deepseek-reasoner',
        name: 'deepseek-reasoner',
        label: 'DeepSeek Reasoner',
        contextWindow: 64000,
        inputCostPer1k: 0.00055,
        outputCostPer1k: 0.00219,
        isDefault: false,
      },
    ],
  },
  {
    type: 'openrouter',
    displayName: 'OpenRouter',
    keyPrefix: 'sk-or-',
    endpoint: 'https://openrouter.ai/api/v1',
    docsUrl: 'https://openrouter.ai/settings/keys',
    color: '#7c3aed',
    models: [
      {
        id: 'openrouter/auto',
        name: 'auto',
        label: 'Auto (cost-optimized)',
        contextWindow: 200000,
        inputCostPer1k: null,
        outputCostPer1k: null,
        isDefault: true,
      },
    ],
  },
];

export const PROVIDER_MAP: Record<AIProviderType, AIProviderMeta> = PROVIDER_CATALOG.reduce(
  (acc, meta) => {
    acc[meta.type] = meta;
    return acc;
  },
  {} as Record<AIProviderType, AIProviderMeta>,
);

export function availableModels(type: AIProviderType): AIModel[] {
  const meta = PROVIDER_MAP[type];
  return meta.models.map((m) => ({
    id: m.id,
    providerType: type,
    name: m.name,
    label: m.label,
    contextWindow: m.contextWindow,
    inputCostPer1k: m.inputCostPer1k,
    outputCostPer1k: m.outputCostPer1k,
    isDefault: m.isDefault,
  }));
}

export function modelCosts(type: AIProviderType, modelName: string): { inputCostPer1k: number | null; outputCostPer1k: number | null } {
  const meta = PROVIDER_MAP[type];
  const model = meta.models.find((m) => m.name === modelName || m.id === modelName);
  return model
    ? { inputCostPer1k: model.inputCostPer1k, outputCostPer1k: model.outputCostPer1k }
    : { inputCostPer1k: null, outputCostPer1k: null };
}

export function isKnownProviderType(value: string): value is AIProviderType {
  return value in PROVIDER_MAP;
}