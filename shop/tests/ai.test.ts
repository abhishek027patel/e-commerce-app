import { createServer, type IncomingMessage } from "node:http"
import type { AddressInfo } from "node:net"
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import { aiStatus, complete, PROVIDERS, type ProviderId } from "@/lib/ai/provider"
import { cleanSuggestions, suggestChanges } from "@/lib/ai/suggest"
import { seedCategories, seedHome } from "@/lib/content/seed"

const page = seedCategories[0]
const answer = JSON.stringify({ changes: [{ field: "tagline", value: "Play beautifully", reason: "Shorter and warmer." }] })

/** Stands in for all providers. It answers in each one's own format, chosen by address. */
let seen: { url: string; headers: IncomingMessage["headers"]; body: any }
let status = 200
let text = answer
const server = createServer(async (req, res) => {
  let raw = ""
  for await (const chunk of req) raw += chunk
  seen = { url: req.url!, headers: req.headers, body: JSON.parse(raw) }
  res.statusCode = status
  res.end(JSON.stringify(
    req.url!.includes(":generateContent") ? { candidates: [{ content: { parts: [{ text: "hmm", thought: true }, { text }] } }] }
      : req.url!.endsWith("/messages") ? { content: [{ type: "thinking", thinking: "hmm" }, { type: "text", text }] }
        : { choices: [{ message: { content: text } }] },
  ))
})
let baseUrl = ""
beforeAll(async () => {
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done))
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}/v1`
})
afterAll(() => server.close())
beforeEach(() => { status = 200; text = answer })

const config = (provider: ProviderId) => ({ provider, model: "test-model", apiKey: "secret", baseUrl })

describe("providers", () => {
  it.each(Object.keys(PROVIDERS) as ProviderId[])("%s returns suggestions through the same interface", async (id) => {
    const { suggestions } = await suggestChanges(config(id), "gaming", page, "Warmer please")
    expect(suggestions).toEqual([{ field: "tagline", before: "Gear up for victory", after: "Play beautifully", reason: "Shorter and warmer." }])
  })

  it("sends each provider its own headers and body", async () => {
    await complete(config("anthropic"), { system: "S", user: "U" })
    expect(seen.url).toBe("/v1/messages")
    expect(seen.headers["x-api-key"]).toBe("secret")
    expect(seen.headers["anthropic-version"]).toBe("2023-06-01")
    expect(seen.body).toMatchObject({ system: "S", messages: [{ role: "user", content: "U" }] })

    await complete(config("gemini"), { system: "S", user: "U" })
    expect(seen.url).toBe("/v1/models/test-model:generateContent")
    expect(seen.headers["x-goog-api-key"]).toBe("secret")

    await complete(config("openai"), { system: "S", user: "U" })
    expect(seen.url).toBe("/v1/chat/completions")
    expect(seen.headers.authorization).toBe("Bearer secret")

    await complete({ ...config("ollama"), apiKey: "" }, { system: "S", user: "U" })
    expect(seen.headers.authorization).toBeUndefined()
  })

  it("explains failures without repeating the provider's response", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    status = 401
    await expect(complete(config("openai"), { system: "", user: "" })).rejects.toThrow("OpenAI rejected the API key.")
    status = 429
    await expect(complete(config("gemini"), { system: "", user: "" })).rejects.toMatchObject({ status: 429 })
    await expect(complete({ ...config("ollama"), baseUrl: "http://127.0.0.1:1" }, { system: "", user: "" })).rejects.toThrow(/could not be reached/)
  })

  it("says what is missing from the settings", () => {
    expect(aiStatus({})).toMatchObject({ ready: false })
    expect(aiStatus({ AI_PROVIDER: "toString", AI_MODEL: "x" })).toMatchObject({ ready: false })
    expect(aiStatus({ AI_PROVIDER: "openai", AI_MODEL: "x" })).toMatchObject({ reason: "Set AI_API_KEY to use OpenAI." })
    expect(aiStatus({ AI_PROVIDER: "custom", AI_MODEL: "x" })).toMatchObject({ reason: "Set AI_BASE_URL to the address of your model server." })
    expect(aiStatus({ AI_PROVIDER: "ollama", AI_MODEL: "x" })).toMatchObject({ ready: true })
  })
})

describe("suggestions are checked, not trusted", () => {
  const clean = (changes: unknown[]) => cleanSuggestions("gaming", page, changes)

  it.each([
    ["a field AI may not change", { field: "slug", value: "hacked" }],
    ["publishing or hiding", { field: "visible", value: "false" }],
    ["photos", { field: "image", value: "https://images.unsplash.com/x" }],
    ["object internals", { field: "__proto__.x", value: "1" }],
    ["a section that does not exist", { field: "subcategories.99.name", value: "Ghost" }],
    ["CSS hidden in a colour", { field: "theme.accent", value: "red; background:url(x)" }],
    ["an unknown font", { field: "theme.font", value: "Comic Sans" }],
    ["text over the limit", { field: "tagline", value: "x".repeat(41) }],
    ["a value that is not text", { field: "tagline", value: { a: 1 } }],
    ["nothing at all", null],
  ])("rejects %s", (_, change) => expect(clean([change])).toEqual({ suggestions: [], rejected: 1 }))

  it("keeps the store name with people", () => {
    expect(cleanSuggestions("home", seedHome, [{ field: "storeName", value: "Other" }]).rejected).toBe(1)
  })

  it("reads JSON wrapped in a code block and refuses plain chat", async () => {
    text = "Sure!\n```json\n" + answer + "\n```"
    expect((await suggestChanges(config("custom"), "gaming", page, "x")).suggestions).toHaveLength(1)
    text = "I think your page is lovely."
    await expect(suggestChanges(config("custom"), "gaming", page, "x")).rejects.toThrow(/expected format/)
  })
})
