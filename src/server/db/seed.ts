import "dotenv/config"
import argon2 from "argon2"
import { eq } from "drizzle-orm"
import { nanoid } from "nanoid"

import { db, sqlite } from "./index"
import { users, type UserRole } from "./schema"

type SeedUser = {
  email: string
  name: string
  role: UserRole
}

const demoUsers: ReadonlyArray<SeedUser> = [
  { email: "creator@example.com", name: "Creator Demo", role: "creator" },
  { email: "student@example.com", name: "Student Demo", role: "student" },
  { email: "admin@example.com", name: "Admin Demo", role: "admin" },
]

async function main() {
  const passwordHash = await argon2.hash("demo1234", { type: argon2.argon2id })

  for (const u of demoUsers) {
    const existing = db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, u.email))
      .all()

    if (existing.length > 0) {
      console.log(`skip  ${u.email} (exists as ${existing[0]!.id})`)
      continue
    }

    const id = nanoid()
    db.insert(users)
      .values({
        id,
        email: u.email,
        name: u.name,
        role: u.role,
        passwordHash,
      })
      .run()
    console.log(`seed  ${u.email} -> ${id}`)
  }

  console.log("done.")
}

main()
  .catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
  .finally(() => {
    sqlite.close()
  })
