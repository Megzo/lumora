import { createTRPCRouter } from "./trpc"
import { authRouter } from "./routers/auth"
import { courseRouter } from "./routers/course"
import { enrollmentRouter } from "./routers/enrollment"
import { sessionRouter } from "./routers/session"

export const appRouter = createTRPCRouter({
  auth: authRouter,
  course: courseRouter,
  session: sessionRouter,
  enrollment: enrollmentRouter,
})

export type AppRouter = typeof appRouter
