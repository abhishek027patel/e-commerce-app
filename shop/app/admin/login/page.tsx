import { redirect } from "next/navigation"
import { LoginForm } from "@/components/admin/login-form"
import { getAdmin, isAuthConfigured } from "@/lib/auth"

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin")
  return (
    <main className="mx-auto max-w-sm px-4 py-24">
      <h1 className="display size-section">Admin sign in</h1>
      {isAuthConfigured() ? (
        <LoginForm />
      ) : (
        <p className="mt-6">Admin login is not set up yet. Run <code className="font-semibold">npm run setup</code> in the shop folder, then restart the app.</p>
      )}
    </main>
  )
}
