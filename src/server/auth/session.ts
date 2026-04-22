import { randomBytes } from "node:crypto"
import {
  deleteCookie,
  getCookie,
  setCookie,
} from "@tanstack/react-start/server"
import { eq } from "drizzle-orm"

import { db } from "#/server/db"
import { authSessions, users, type User } from "#/server/db/schema"

const COOKIE_NAME = process.env.SESSION_COOKIE_NAME ?? "lumora"
const COOKIE_MAX_AGE_SEC = 60 * 60 * 24 * 30 // 30 days
const IS_PROD = process.env.NODE_ENV === "production"

function generateSessionId(): string {
  return randomBytes(32).toString("base64url")
}

export type AuthedContext = {
  sessionId: string
  user: Pick<User, "id" | "email" | "name" | "role">
}

export async function createSessionForUser(userId: string): Promise<string> {
  const id = generateSessionId()
  const expiresAt = new Date(Date.now() + COOKIE_MAX_AGE_SEC * 1000)
  db.insert(authSessions).values({ id, userId, expiresAt }).run()

  setCookie(COOKIE_NAME, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: IS_PROD,
    path: "/",
    maxAge: COOKIE_MAX_AGE_SEC,
  })

  return id
}

export function destroyCurrentSession(): void {
  const id = getCookie(COOKIE_NAME)
  if (id) {
    db.delete(authSessions).where(eq(authSessions.id, id)).run()
  }
  deleteCookie(COOKIE_NAME, { path: "/" })
}

function resolveAuthById(
  sessionId: string,
  cleanupExpired: boolean,
): AuthedContext | null {
  const rows = db
    .select({
      sessionId: authSessions.id,
      expiresAt: authSessions.expiresAt,
      userId: users.id,
      email: users.email,
      name: users.name,
      role: users.role,
    })
    .from(authSessions)
    .innerJoin(users, eq(users.id, authSessions.userId))
    .where(eq(authSessions.id, sessionId))
    .all()

  const row = rows[0]
  if (!row) return null

  if (row.expiresAt.getTime() < Date.now()) {
    if (cleanupExpired) {
      db.delete(authSessions).where(eq(authSessions.id, sessionId)).run()
    }
    return null
  }

  return {
    sessionId: row.sessionId,
    user: {
      id: row.userId,
      email: row.email,
      name: row.name,
      role: row.role,
    },
  }
}

export async function readCurrentAuth(): Promise<AuthedContext | null> {
  const id = getCookie(COOKIE_NAME)
  if (!id) return null
  const auth = resolveAuthById(id, true)
  if (!auth) {
    deleteCookie(COOKIE_NAME, { path: "/" })
    return null
  }
  return auth
}

function parseCookieHeader(header: string | null): Record<string, string> {
  if (!header) return {}
  const out: Record<string, string> = {}
  for (const part of header.split(";")) {
    const idx = part.indexOf("=")
    if (idx <= 0) continue
    const k = part.slice(0, idx).trim()
    if (!k) continue
    const raw = part.slice(idx + 1).trim()
    try {
      out[k] = decodeURIComponent(raw)
    } catch {
      out[k] = raw
    }
  }
  return out
}

export async function readAuthFromRequest(
  request: Request,
): Promise<AuthedContext | null> {
  const cookies = parseCookieHeader(request.headers.get("cookie"))
  const id = cookies[COOKIE_NAME]
  if (!id) return null
  return resolveAuthById(id, true)
}
