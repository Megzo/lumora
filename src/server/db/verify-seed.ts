import "dotenv/config"
import { eq } from "drizzle-orm"
import argon2 from "argon2"

import { db, sqlite } from "./index"
import { users } from "./schema"

async function main() {
  const all = db.select().from(users).all()
  console.log(`users: ${all.length}`)
  for (const u of all) {
    const ok = await argon2.verify(u.passwordHash, "demo1234")
    console.log(`  ${u.email}  role=${u.role}  verify(demo1234)=${ok}`)
  }
  const wrong = await argon2.verify(
    all[0]!.passwordHash,
    "wrong-password",
  )
  console.log(`sanity: wrong-password verify=${wrong} (expected false)`)
}

main().finally(() => sqlite.close())
