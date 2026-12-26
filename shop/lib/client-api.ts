import type { Issue } from "./content/types"

export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly issues: Issue[]) {
    super(message)
  }
}

export async function api<T = unknown>(path: string, method: "POST" | "PUT", body?: unknown): Promise<T> {
  const form = body instanceof FormData
  let response: Response
  try {
    response = await fetch(`/api/v1${path}`, {
      method,
      headers: form ? undefined : { "Content-Type": "application/json" },
      body: form ? body : JSON.stringify(body ?? {}),
    })
  } catch {
    throw new ApiError("The server could not be reached. Check your connection.", 0, [])
  }
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new ApiError(data.message ?? "Something went wrong.", response.status, data.issues ?? [])
  return data as T
}
