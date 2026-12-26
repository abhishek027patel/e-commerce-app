/**
 * One small interface over every AI provider. The rest of the app only calls `complete`,
 * so changing provider means changing .env.local, not code.
 */
export class AiError extends Error {
  constructor(message: string, readonly status = 502) {
    super(message)
  }
}

export interface Prompt {
  system: string
  user: string
}

export interface AiConfig {
  provider: ProviderId
  model: string
  apiKey: string
  baseUrl: string
}

interface Call {
  url: string
  headers: Record<string, string>
  body: unknown
}

interface Provider {
  label: string
  baseUrl: string
  needsKey: boolean
  build(config: AiConfig, prompt: Prompt): Call
  read(response: any): unknown
}

const MAX_TOKENS = 8000
const TIMEOUT = 60_000

/** The chat completions format, which Grok, Ollama and most self-hosted model servers also accept. */
const chatCompletions = {
  build: ({ baseUrl, model, apiKey }: AiConfig, { system, user }: Prompt): Call => ({
    url: `${baseUrl}/chat/completions`,
    headers: apiKey ? { Authorization: `Bearer ${apiKey}` } : ({} as Record<string, string>),
    body: { model, messages: [{ role: "system", content: system }, { role: "user", content: user }] },
  }),
  read: (response: any) => response?.choices?.[0]?.message?.content,
}

export const PROVIDERS = {
  openai: { label: "OpenAI", baseUrl: "https://api.openai.com/v1", needsKey: true, ...chatCompletions },
  grok: { label: "Grok", baseUrl: "https://api.x.ai/v1", needsKey: true, ...chatCompletions },
  ollama: { label: "Ollama", baseUrl: "http://localhost:11434/v1", needsKey: false, ...chatCompletions },
  custom: { label: "Custom model", baseUrl: "", needsKey: false, ...chatCompletions },
  anthropic: {
    label: "Claude",
    baseUrl: "https://api.anthropic.com/v1",
    needsKey: true,
    build: ({ baseUrl, model, apiKey }, { system, user }) => ({
      url: `${baseUrl}/messages`,
      headers: { "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
      body: { model, max_tokens: MAX_TOKENS, system, messages: [{ role: "user", content: user }] },
    }),
    read: (response) => response?.content?.filter((part: any) => part.type === "text").map((part: any) => part.text).join(""),
  },
  gemini: {
    label: "Gemini",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta",
    needsKey: true,
    build: ({ baseUrl, model, apiKey }, { system, user }) => ({
      url: `${baseUrl}/models/${encodeURIComponent(model)}:generateContent`,
      headers: { "x-goog-api-key": apiKey },
      body: { systemInstruction: { parts: [{ text: system }] }, contents: [{ role: "user", parts: [{ text: user }] }] },
    }),
    read: (response) => response?.candidates?.[0]?.content?.parts?.filter((part: any) => !part.thought).map((part: any) => part.text ?? "").join(""),
  },
} satisfies Record<string, Provider>

export type ProviderId = keyof typeof PROVIDERS

export type AiStatus = { ready: true; config: AiConfig; label: string } | { ready: false; reason: string }

export function aiStatus(env: Record<string, string | undefined> = process.env): AiStatus {
  const id = env.AI_PROVIDER?.trim().toLowerCase()
  if (!id) return { ready: false, reason: "No AI provider is connected yet. Add one in .env.local when you are ready." }
  if (!Object.hasOwn(PROVIDERS, id)) {
    return { ready: false, reason: `AI_PROVIDER is "${id}". Use one of: ${Object.keys(PROVIDERS).join(", ")}.` }
  }
  const provider: Provider = PROVIDERS[id as ProviderId]
  const model = env.AI_MODEL?.trim() ?? ""
  const apiKey = env.AI_API_KEY?.trim() ?? ""
  const baseUrl = (env.AI_BASE_URL?.trim() || provider.baseUrl).replace(/\/+$/, "")
  if (!model) return { ready: false, reason: "Set AI_MODEL to the model name from your provider." }
  if (!baseUrl) return { ready: false, reason: "Set AI_BASE_URL to the address of your model server." }
  if (provider.needsKey && !apiKey) return { ready: false, reason: `Set AI_API_KEY to use ${provider.label}.` }
  return { ready: true, label: provider.label, config: { provider: id as ProviderId, model, apiKey, baseUrl } }
}

export async function complete(config: AiConfig, prompt: Prompt): Promise<string> {
  const provider: Provider = PROVIDERS[config.provider]
  const { url, headers, body } = provider.build(config, prompt)
  let response: Response
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT),
    })
  } catch {
    throw new AiError(`${provider.label} could not be reached. Check that it is running and AI_BASE_URL is right.`)
  }
  if (!response.ok) {
    // The provider's own message goes to the server log only, since it can include account details.
    console.error(`${provider.label} answered ${response.status}`, (await response.text()).slice(0, 500))
    if (response.status === 401 || response.status === 403) throw new AiError(`${provider.label} rejected the API key.`)
    if (response.status === 404) throw new AiError(`${provider.label} does not know the model "${config.model}".`)
    if (response.status === 429) throw new AiError(`${provider.label} is busy or your usage limit is reached. Try again later.`, 429)
    throw new AiError(`${provider.label} had a problem (${response.status}). Try again.`)
  }
  const text = provider.read(await response.json().catch(() => null))
  if (typeof text !== "string" || !text.trim()) throw new AiError(`${provider.label} sent an empty answer. Try again.`)
  return text
}
