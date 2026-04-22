import Database from "better-sqlite3"
import { drizzle } from "drizzle-orm/better-sqlite3"

import * as schema from "./schema"

const rawUrl = process.env.DATABASE_URL ?? "file:./local.db"
const dbPath = rawUrl.startsWith("file:") ? rawUrl.slice("file:".length) : rawUrl

export const sqlite = new Database(dbPath)
sqlite.pragma("journal_mode = WAL")
sqlite.pragma("foreign_keys = ON")

export const db = drizzle(sqlite, { schema })
export { schema }
