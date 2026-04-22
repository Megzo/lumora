import type { AuthedContext } from "#/server/auth/session"
import { readAuthFromRequest } from "#/server/auth/session"

export type TRPCContext = {
  req: Request
  auth: AuthedContext | null
}

export async function createContext(req: Request): Promise<TRPCContext> {
  const auth = await readAuthFromRequest(req)
  return { req, auth }
}
