import { createServerFn } from "@tanstack/react-start"
import { eq, sql } from "drizzle-orm"
import { nanoid } from "nanoid"
import { z } from "zod"

import { db } from "#/server/db"
import {
  courseEnrollments,
  users,
  type UserRole,
} from "#/server/db/schema"
import { hashPassword, verifyPassword } from "./password"
import {
  createSessionForUser,
  destroyCurrentSession,
  readCurrentAuth,
} from "./session"

const emailSchema = z
  .string()
  .trim()
  .min(3)
  .max(320)
  .email()
  .transform((s) => s.toLowerCase())

const passwordSchema = z.string().min(8).max(200)
const nameSchema = z.string().trim().min(1).max(120)

export type AuthedUser = {
  id: string
  email: string
  name: string
  role: UserRole
}

export const loginFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({ email: emailSchema, password: passwordSchema }),
  )
  .handler(async ({ data }): Promise<AuthedUser> => {
    const rows = db
      .select()
      .from(users)
      .where(eq(users.email, data.email))
      .all()

    const user = rows[0]
    if (!user) throw new Error("Invalid email or password")

    const ok = await verifyPassword(user.passwordHash, data.password)
    if (!ok) throw new Error("Invalid email or password")

    await createSessionForUser(user.id)
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    }
  })

export const registerFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      email: emailSchema,
      password: passwordSchema,
      name: nameSchema,
    }),
  )
  .handler(async ({ data }): Promise<AuthedUser> => {
    const existing = db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, data.email))
      .all()
    if (existing.length > 0) {
      throw new Error("An account with that email already exists")
    }

    const id = nanoid()
    const passwordHash = await hashPassword(data.password)

    db.insert(users)
      .values({
        id,
        email: data.email,
        name: data.name,
        passwordHash,
        role: "student",
      })
      .run()

    // Activate any pending enrollments invited to this email (case-insensitive).
    db.update(courseEnrollments)
      .set({ userId: id, status: "active" })
      .where(
        sql`lower(${courseEnrollments.invitedEmail}) = ${data.email}`,
      )
      .run()

    await createSessionForUser(id)
    return {
      id,
      email: data.email,
      name: data.name,
      role: "student",
    }
  })

export const logoutFn = createServerFn({ method: "POST" }).handler(
  async (): Promise<{ ok: true }> => {
    destroyCurrentSession()
    return { ok: true }
  },
)

export const getCurrentUserFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<AuthedUser | null> => {
    const auth = await readCurrentAuth()
    if (!auth) return null
    return auth.user
  },
)
