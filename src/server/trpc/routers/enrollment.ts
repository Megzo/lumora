import { createTRPCRouter, protectedProcedure } from "../trpc"

export const enrollmentRouter = createTRPCRouter({
  // Invite + activation procedures land in step 10 (email) / step 6 (DB).
  listMine: protectedProcedure.query(() => {
    return [] as Array<{ courseId: string; status: "pending" | "active" }>
  }),
})
