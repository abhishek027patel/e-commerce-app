"use client"
import { useRouter } from "next/navigation"
import { api } from "@/lib/client-api"

export function SignOut() {
  const router = useRouter()
  return (
    <button className="font-medium underline underline-offset-4" onClick={async () => { await api("/auth/logout", "POST").catch(() => {}); router.replace("/admin/login"); router.refresh() }}>
      Sign out
    </button>
  )
}
