"use client"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { api } from "@/lib/client-api"

export function LoginForm() {
  const router = useRouter()
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function submit(form: FormData) {
    setBusy(true)
    setError("")
    try {
      await api("/auth/login", "POST", { email: form.get("email"), password: form.get("password") })
      router.replace("/admin")
      router.refresh()
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }

  return (
    <form className="mt-8 grid gap-5" onSubmit={(e) => { e.preventDefault(); submit(new FormData(e.currentTarget)) }}>
      <label className="font-medium">Email<input name="email" type="email" required autoComplete="username" className="field mt-1.5" /></label>
      <label className="font-medium">Password<input name="password" type="password" required autoComplete="current-password" className="field mt-1.5" /></label>
      {error && <p role="alert" className="font-medium text-red-700">{error}</p>}
      <button className="button" disabled={busy}>{busy ? "Signing in" : "Sign in"}</button>
    </form>
  )
}
