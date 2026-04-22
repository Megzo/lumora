import { createTRPCRouter, protectedProcedure } from "../trpc"

export const sessionRouter = createTRPCRouter({
  // Live + recording procedures land in steps 8-9.
  listUpcoming: protectedProcedure.query(() => {
    return [] as Array<{ id: string; title: string }>
  }),
})
