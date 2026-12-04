import type { AIMessage } from "../types";

export interface AIModel {
  id: string;
  label: string;
}

export interface AIProvider {
  id: string;
  name: string;
  baseUrl: string;
  apiKeyLabel: string;
  apiKeyPlaceholder: string;
  color: string;
  isOpenAICompat: boolean;
  models: AIModel[];
}

export const PROVIDERS: AIProvider[] = [
  {
    id: "anthropic",
    name: "Anthropic",
    baseUrl: "https://api.anthropic.com/v1/messages",
    apiKeyLabel: "Anthropic API Key",
    apiKeyPlaceholder: "sk-ant-api03-...",
    color: "#CC785C",
    isOpenAICompat: false,
    models: [
      { id: "claude-sonnet-4-5", label: "Claude Sonnet 4.5 (Recommended)" },
      { id: "claude-opus-4-5", label: "Claude Opus 4.5 (Most capable)" },
      { id: "claude-haiku-4-5", label: "Claude Haiku 4.5 (Fast)" },
      { id: "claude-3-5-sonnet-20241022", label: "Claude 3.5 Sonnet" },
      { id: "claude-3-5-haiku-20241022", label: "Claude 3.5 Haiku" },
      { id: "claude-3-opus-20240229", label: "Claude 3 Opus" },
    ],
  },
  {
    id: "groq",
    name: "Groq",
    baseUrl: "https://api.groq.com/openai/v1",
    apiKeyLabel: "Groq API Key",
    apiKeyPlaceholder: "gsk_...",
    color: "#F55036",
    isOpenAICompat: true,
    models: [
      { id: "openai/gpt-oss-120b", label: "GPT OSS 120B (Recommended)" },
      { id: "openai/gpt-oss-20b", label: "GPT OSS 20B (Fast)" },
      { id: "qwen/qwen3.8-27b", label: "Qwen 3.8 27B" },
    ],
  },
  {
    id: "openai",
    name: "OpenAI",
    baseUrl: "https://api.openai.com/v1",
    apiKeyLabel: "OpenAI API Key",
    apiKeyPlaceholder: "sk-...",
    color: "#74AA9C",
    isOpenAICompat: true,
    models: [
      { id: "gpt-4o", label: "GPT-4o" },
      { id: "gpt-4o-mini", label: "GPT-4o Mini (Rapid)" },
      { id: "gpt-4-turbo", label: "GPT-4 Turbo" },
      { id: "gpt-4", label: "GPT-4" },
      { id: "gpt-3.5-turbo", label: "GPT-3.5 Turbo" },
      { id: "o3-mini", label: "o3-mini (Reasoning)" },
      { id: "o1-mini", label: "o1-mini (Reasoning)" },
      { id: "o1-preview", label: "o1-preview (Reasoning)" },
    ],
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    baseUrl: "https://openrouter.ai/api/v1",
    apiKeyLabel: "OpenRouter API Key",
    apiKeyPlaceholder: "sk-or-v1-...",
    color: "#6468EE",
    isOpenAICompat: true,
    models: [
      { id: "anthropic/claude-sonnet-4-5", label: "Claude Sonnet 4.5" },
      { id: "openai/gpt-4o", label: "GPT-4o" },
      { id: "meta-llama/llama-3.3-70b-instruct", label: "Llama 3.3 70B" },
      { id: "google/gemini-2.0-flash-exp:free", label: "Gemini 2.0 Flash (Free)" },
      { id: "deepseek/deepseek-r1", label: "DeepSeek R1" },
      { id: "mistralai/mistral-large", label: "Mistral Large" },
      { id: "qwen/qwq-32b", label: "Qwen QwQ 32B" },
      { id: "x-ai/grok-2", label: "Grok 2" },
      { id: "meta-llama/llama-3.1-8b-instruct:free", label: "Llama 3.1 8B (Free)" },
    ],
  },
  {
    id: "mistral",
    name: "Mistral AI",
    baseUrl: "https://api.mistral.ai/v1",
    apiKeyLabel: "Mistral API Key",
    apiKeyPlaceholder: "...",
    color: "#FA6633",
    isOpenAICompat: true,
    models: [
      { id: "mistral-large-latest", label: "Mistral Large (Recommended)" },
      { id: "mistral-medium-latest", label: "Mistral Medium" },
      { id: "mistral-small-latest", label: "Mistral Small" },
      { id: "codestral-latest", label: "Codestral (Cod)" },
      { id: "open-mixtral-8x22b", label: "Mixtral 8x22B" },
      { id: "open-mixtral-8x7b", label: "Mixtral 8x7B" },
    ],
  },
  {
    id: "google",
    name: "Google Gemini",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    apiKeyLabel: "Google AI API Key",
    apiKeyPlaceholder: "AIza...",
    color: "#4285F4",
    isOpenAICompat: true,
    models: [
      { id: "gemini-2.0-flash", label: "Gemini 2.0 Flash (Fast)" },
      { id: "gemini-2.0-flash-thinking-exp", label: "Gemini 2.0 Flash Thinking" },
      { id: "gemini-1.5-pro", label: "Gemini 1.5 Pro" },
      { id: "gemini-1.5-flash", label: "Gemini 1.5 Flash" },
      { id: "gemini-1.5-flash-8b", label: "Gemini 1.5 Flash 8B (Rapid)" },
    ],
  },
  {
    id: "xai",
    name: "xAI Grok",
    baseUrl: "https://api.x.ai/v1",
    apiKeyLabel: "xAI API Key",
    apiKeyPlaceholder: "xai-...",
    color: "#1A1A1A",
    isOpenAICompat: true,
    models: [
      { id: "grok-3", label: "Grok 3" },
      { id: "grok-3-mini", label: "Grok 3 Mini (Fast)" },
      { id: "grok-2", label: "Grok 2" },
      { id: "grok-beta", label: "Grok Beta" },
      { id: "grok-vision-beta", label: "Grok Vision Beta" },
    ],
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    baseUrl: "https://api.deepseek.com",
    apiKeyLabel: "DeepSeek API Key",
    apiKeyPlaceholder: "sk-...",
    color: "#4A6CF7",
    isOpenAICompat: true,
    models: [
      { id: "deepseek-chat", label: "DeepSeek V3 (Chat)" },
      { id: "deepseek-reasoner", label: "DeepSeek R1 (Reasoning)" },
    ],
  },
  {
    id: "together",
    name: "Together AI",
    baseUrl: "https://api.together.xyz/v1",
    apiKeyLabel: "Together AI API Key",
    apiKeyPlaceholder: "...",
    color: "#FF6B6B",
    isOpenAICompat: true,
    models: [
      { id: "meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo", label: "Llama 3.1 70B Turbo" },
      { id: "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo", label: "Llama 3.1 8B Turbo (Fast)" },
      { id: "mistralai/Mixtral-8x7B-Instruct-v0.1", label: "Mixtral 8x7B" },
      { id: "Qwen/Qwen2.5-72B-Instruct-Turbo", label: "Qwen 2.5 72B Turbo" },
      { id: "deepseek-ai/DeepSeek-R1", label: "DeepSeek R1" },
      { id: "google/gemma-2-27b-it", label: "Gemma 2 27B" },
    ],
  },
  {
    id: "perplexity",
    name: "Perplexity",
    baseUrl: "https://api.perplexity.ai",
    apiKeyLabel: "Perplexity API Key",
    apiKeyPlaceholder: "pplx-...",
    color: "#20B2AA",
    isOpenAICompat: true,
    models: [
      { id: "sonar-pro", label: "Sonar Pro (Search)" },
      { id: "sonar", label: "Sonar (Search)" },
      { id: "sonar-reasoning-pro", label: "Sonar Reasoning Pro" },
      { id: "sonar-reasoning", label: "Sonar Reasoning" },
      { id: "r1-1776", label: "R1-1776 (Reasoning)" },
    ],
  },
];

export function getProvider(id: string): AIProvider {
  return PROVIDERS.find((p) => p.id === id) ?? PROVIDERS[0];
}

async function callAnthropic(
  apiKey: string,
  model: string,
  messages: AIMessage[],
  systemPrompt: string
): Promise<string> {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      system: systemPrompt,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    }),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(
      (err as { error?: { message?: string } }).error?.message || `API error ${response.status}`
    );
  }
  const data = await response.json() as { content: Array<{ type: string; text: string }> };
  return data.content[0]?.text ?? "";
}

async function callOpenAICompat(
  baseUrl: string,
  apiKey: string,
  model: string,
  messages: AIMessage[],
  systemPrompt: string
): Promise<string> {
  const msgs = [
    { role: "system", content: systemPrompt },
    ...messages.map((m) => ({ role: m.role, content: m.content })),
  ];
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ model, max_tokens: 4096, messages: msgs }),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(
      (err as { error?: { message?: string } }).error?.message || `API error ${response.status}`
    );
  }
  const data = await response.json() as {
    choices: Array<{ message: { content: string } }>;
  };
  return data.choices[0]?.message?.content ?? "";
}

export async function callAI(
  providerId: string,
  apiKey: string,
  model: string,
  messages: AIMessage[],
  systemPrompt: string
): Promise<string> {
  const provider = getProvider(providerId);
  if (!provider.isOpenAICompat) {
    return callAnthropic(apiKey, model, messages, systemPrompt);
  }
  return callOpenAICompat(provider.baseUrl, apiKey, model, messages, systemPrompt);
}

async function callAnthropicStream(
  apiKey: string,
  model: string,
  messages: AIMessage[],
  systemPrompt: string,
  onChunk: (chunk: string) => void
): Promise<void> {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      stream: true,
      system: systemPrompt,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    }),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(
      (err as { error?: { message?: string } }).error?.message || `API error ${response.status}`
    );
  }
  const reader = response.body?.getReader();
  if (!reader) throw new Error("No response body");
  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    for (const line of decoder.decode(value).split("\n")) {
      if (!line.startsWith("data: ")) continue;
      const raw = line.slice(6);
      if (raw === "[DONE]") break;
      try {
        const parsed = JSON.parse(raw) as {
          type: string;
          delta?: { type: string; text?: string };
        };
        if (
          parsed.type === "content_block_delta" &&
          parsed.delta?.type === "text_delta" &&
          parsed.delta.text
        ) {
          onChunk(parsed.delta.text);
        }
      } catch {}
    }
  }
}

async function callOpenAICompatStream(
  baseUrl: string,
  apiKey: string,
  model: string,
  messages: AIMessage[],
  systemPrompt: string,
  onChunk: (chunk: string) => void
): Promise<void> {
  const msgs = [
    { role: "system", content: systemPrompt },
    ...messages.map((m) => ({ role: m.role, content: m.content })),
  ];
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ model, max_tokens: 4096, stream: true, messages: msgs }),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(
      (err as { error?: { message?: string } }).error?.message || `API error ${response.status}`
    );
  }
  const reader = response.body?.getReader();
  if (!reader) throw new Error("No response body");
  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    for (const line of decoder.decode(value).split("\n")) {
      if (!line.startsWith("data: ")) continue;
      const raw = line.slice(6);
      if (raw === "[DONE]") break;
      try {
        const parsed = JSON.parse(raw) as {
          choices?: Array<{ delta?: { content?: string } }>;
        };
        const chunk = parsed.choices?.[0]?.delta?.content;
        if (chunk) onChunk(chunk);
      } catch {}
    }
  }
}

export async function callAIStream(
  providerId: string,
  apiKey: string,
  model: string,
  messages: AIMessage[],
  systemPrompt: string,
  onChunk: (chunk: string) => void
): Promise<void> {
  const provider = getProvider(providerId);
  if (!provider.isOpenAICompat) {
    return callAnthropicStream(apiKey, model, messages, systemPrompt, onChunk);
  }
  return callOpenAICompatStream(provider.baseUrl, apiKey, model, messages, systemPrompt, onChunk);
}

export function newMessageId(): string {
  return `msg_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

export async function markdownToHtml(md: string): Promise<string> {
  const { marked } = await import("marked");
  marked.setOptions({ breaks: true, gfm: true });
  return marked(md) as string;
}
