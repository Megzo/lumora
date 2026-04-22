import { createTRPCRouter, protectedProcedure } from "../trpc"

export const courseRouter = createTRPCRouter({
  // Domain procedures land in step 6.
  listMine: protectedProcedure.query(() => {
    return [] as Array<{ id: string; title: string }>
  }),
})
