import { initTRPC, TRPCError } from "@trpc/server"

import type { TRPCContext } from "./context"

const t = initTRPC.context<TRPCContext>().create()

export const createTRPCRouter = t.router
export const mergeTRPCRouters = t.mergeRouters
export const publicProcedure = t.procedure

export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.auth) {
    throw new TRPCError({ code: "UNAUTHORIZED" })
  }
  return next({
    ctx: { ...ctx, auth: ctx.auth, user: ctx.auth.user },
  })
})
