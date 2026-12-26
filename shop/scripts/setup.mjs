// Creates .env.local with a random admin password. Never overwrites an existing file.
import { randomBytes } from "node:crypto"
import { existsSync, readFileSync, writeFileSync } from "node:fs"

if (existsSync(".env.local")) {
  console.log(".env.local already exists. Your admin login is in that file.")
} else {
  const password = randomBytes(12).toString("base64url")
  const env = readFileSync(".env.example", "utf8")
    .replace("ADMIN_PASSWORD=", `ADMIN_PASSWORD=${password}`)
    .replace("SESSION_SECRET=", `SESSION_SECRET=${randomBytes(32).toString("hex")}`)
  writeFileSync(".env.local", env, { mode: 0o600 })
  console.log("Created .env.local with a random admin password. Open the file to see it.")
}
