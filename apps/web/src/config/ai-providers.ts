export type AIProviderType =
  | 'gemini'
  | 'openai'
  | 'anthropic'
  | 'groq'
  | 'deepseek'
  | 'openrouter';

export interface AIProviderModelMeta {
  id: string;
  name: string;
  label: string;
  contextWindow: number;
  inputCostPer1k: number | null;
  outputCostPer1k: number | null;
  isDefault: boolean;
}

export interface AIProviderMeta {
  type: AIProviderType;
  name: string;
  shortName: string;
  description: string;
  keyPrefix: string;
  keyPlaceholder: string;
  docsUrl: string;
  color: string;
  models: AIProviderModelMeta[];
}

export const aiProviders: AIProviderMeta[] = [
  {
    type: 'openai',
    name: 'OpenAI',
    shortName: 'OpenAI',
    description: 'GPT-4o, GPT-4o mini, and other ChatGPT models for high-quality email generation.',
    keyPrefix: 'sk-',
    keyPlaceholder: 'sk-...',
    docsUrl: 'https://platform.openai.com/api-keys',
    color: '#10a37f',
    models: [
      { id: 'gpt-4o', name: 'gpt-4o', label: 'GPT-4o', contextWindow: 128000, inputCostPer1k: 0.005, outputCostPer1k: 0.015, isDefault: true },
      { id: 'gpt-4o-mini', name: 'gpt-4o-mini', label: 'GPT-4o Mini', contextWindow: 128000, inputCostPer1k: 0.00015, outputCostPer1k: 0.0006, isDefault: false },
    ],
  },
  {
    type: 'anthropic',
    name: 'Anthropic Claude',
    shortName: 'Claude',
    description: 'Claude 3.5 Sonnet and Haiku for nuanced, human-sounding outreach.',
    keyPrefix: 'sk-ant-',
    keyPlaceholder: 'sk-ant-...',
    docsUrl: 'https://console.anthropic.com/settings/keys',
    color: '#d97757',
    models: [
      { id: 'claude-3-5-sonnet', name: 'claude-3-5-sonnet', label: 'Claude 3.5 Sonnet', contextWindow: 200000, inputCostPer1k: 0.003, outputCostPer1k: 0.015, isDefault: true },
      { id: 'claude-3-5-haiku', name: 'claude-3-5-haiku', label: 'Claude 3.5 Haiku', contextWindow: 200000, inputCostPer1k: 0.0008, outputCostPer1k: 0.004, isDefault: false },
    ],
  },
  {
    type: 'gemini',
    name: 'Google Gemini',
    shortName: 'Gemini',
    description: 'Gemini Pro and Flash models with strong research and long-context capabilities.',
    keyPrefix: 'AIza',
    keyPlaceholder: 'AIza...',
    docsUrl: 'https://aistudio.google.com/apikey',
    color: '#4285f4',
    models: [
      { id: 'gemini-1.5-pro', name: 'gemini-1.5-pro', label: 'Gemini 1.5 Pro', contextWindow: 2000000, inputCostPer1k: 0.00125, outputCostPer1k: 0.005, isDefault: true },
      { id: 'gemini-1.5-flash', name: 'gemini-1.5-flash', label: 'Gemini 1.5 Flash', contextWindow: 1000000, inputCostPer1k: 0.000075, outputCostPer1k: 0.0003, isDefault: false },
    ],
  },
  {
    type: 'groq',
    name: 'Groq',
    shortName: 'Groq',
    description: 'Ultra-fast inference for Llama and Mixtral models — ideal for high-volume campaigns.',
    keyPrefix: 'gsk_',
    keyPlaceholder: 'gsk_...',
    docsUrl: 'https://console.groq.com/keys',
    color: '#f55036',
    models: [
      { id: 'llama-3.3-70b', name: 'llama-3.3-70b-versatile', label: 'Llama 3.3 70B', contextWindow: 128000, inputCostPer1k: 0.00059, outputCostPer1k: 0.00079, isDefault: true },
      { id: 'llama-3.1-8b', name: 'llama-3.1-8b-instant', label: 'Llama 3.1 8B Instant', contextWindow: 128000, inputCostPer1k: 0.00005, outputCostPer1k: 0.00008, isDefault: false },
    ],
  },
  {
    type: 'deepseek',
    name: 'DeepSeek',
    shortName: 'DeepSeek',
    description: 'Cost-effective models with strong reasoning for research-heavy outreach.',
    keyPrefix: 'sk-',
    keyPlaceholder: 'sk-...',
    docsUrl: 'https://platform.deepseek.com/api_keys',
    color: '#4d6bfe',
    models: [
      { id: 'deepseek-chat', name: 'deepseek-chat', label: 'DeepSeek Chat', contextWindow: 64000, inputCostPer1k: 0.00014, outputCostPer1k: 0.00028, isDefault: true },
      { id: 'deepseek-reasoner', name: 'deepseek-reasoner', label: 'DeepSeek Reasoner', contextWindow: 64000, inputCostPer1k: 0.00055, outputCostPer1k: 0.00219, isDefault: false },
    ],
  },
  {
    type: 'openrouter',
    name: 'OpenRouter',
    shortName: 'OpenRouter',
    description: 'Access 200+ models through a single API key — switch providers without re-keying.',
    keyPrefix: 'sk-or-',
    keyPlaceholder: 'sk-or-...',
    docsUrl: 'https://openrouter.ai/keys',
    color: '#8a3ffc',
    models: [
      { id: 'auto', name: 'auto', label: 'Auto (cost-optimized)', contextWindow: 128000, inputCostPer1k: null, outputCostPer1k: null, isDefault: true },
    ],
  },
];

export const aiProviderMap: Record<AIProviderType, AIProviderMeta> = aiProviders.reduce(
  (acc, p) => ({ ...acc, [p.type]: p }),
  {} as Record<AIProviderType, AIProviderMeta>
);