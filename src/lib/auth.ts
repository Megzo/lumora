import { redirect } from "@tanstack/react-router"

import { getCurrentUserFn, type AuthedUser } from "#/server/auth/actions"

export async function requireUser(currentPath: string): Promise<AuthedUser> {
  const user = await getCurrentUserFn()
  if (!user) {
    throw redirect({
      to: "/login",
      search: { redirect_url: currentPath },
    })
  }
  return user
}
