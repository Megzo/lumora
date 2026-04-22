import "dotenv/config"
import { defineConfig } from "drizzle-kit"

const rawUrl = process.env.DATABASE_URL ?? "file:./local.db"
const url = rawUrl.startsWith("file:") ? rawUrl.slice("file:".length) : rawUrl

export default defineConfig({
  dialect: "sqlite",
  schema: "./src/server/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url },
  strict: true,
  verbose: true,
})
