import { createTRPCRouter, publicProcedure } from "../trpc"

export const authRouter = createTRPCRouter({
  me: publicProcedure.query(({ ctx }) => {
    if (!ctx.auth) return null
    return ctx.auth.user
  }),
})
