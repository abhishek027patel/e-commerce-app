"use client"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { api } from "@/lib/client-api"

export function NewCategory() {
  const router = useRouter()
  const [error, setError] = useState("")
  return (
    <form
      className="mt-8 flex flex-wrap items-end gap-3"
      onSubmit={async (e) => {
        e.preventDefault()
        try {
          const { slug } = await api<{ slug: string }>("/admin/categories", "POST", { name: new FormData(e.currentTarget).get("name") })
          router.push(`/admin/pages/${slug}`)
        } catch (err) {
          setError((err as Error).message)
        }
      }}
    >
      <label className="font-medium">New category<input name="name" required maxLength={24} placeholder="Garden" className="field mt-1.5 w-64 placeholder:text-quiet" /></label>
      <button className="button">Create category</button>
      {error && <p role="alert" className="w-full font-medium text-red-700">{error}</p>}
    </form>
  )
}
