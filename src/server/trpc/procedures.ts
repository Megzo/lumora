import { TRPCError } from "@trpc/server"
import { and, eq, or } from "drizzle-orm"
import { z } from "zod"

import { db } from "#/server/db"
import {
  courseEnrollments,
  courseOwnerships,
  courses,
  sessionPresenters,
  sessions,
  type CourseOwnership,
  type Session,
} from "#/server/db/schema"
import { protectedProcedure } from "./trpc"

export const courseOwnerProcedure = protectedProcedure
  .input(z.object({ courseId: z.string().min(1) }))
  .use(async ({ ctx, input, next }) => {
    const rows = db
      .select()
      .from(courseOwnerships)
      .innerJoin(courses, eq(courses.id, courseOwnerships.courseId))
      .where(
        and(
          eq(courseOwnerships.courseId, input.courseId),
          eq(courseOwnerships.userId, ctx.user.id),
        ),
      )
      .all()
    const row = rows[0]
    if (!row) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "Not an owner of this course",
      })
    }
    return next({
      ctx: {
        ...ctx,
        ownership: row.course_ownerships satisfies CourseOwnership,
        course: row.courses,
      },
    })
  })

export const courseAdminProcedure = courseOwnerProcedure.use(
  async ({ ctx, next }) => {
    if (ctx.ownership.role !== "admin") {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "Only course admins can perform this action",
      })
    }
    return next({ ctx })
  },
)

export const sessionOwnerProcedure = protectedProcedure
  .input(z.object({ sessionId: z.string().min(1) }))
  .use(async ({ ctx, input, next }) => {
    const sessionRow = db
      .select()
      .from(sessions)
      .where(eq(sessions.id, input.sessionId))
      .all()[0]
    if (!sessionRow) {
      throw new TRPCError({ code: "NOT_FOUND", message: "Session not found" })
    }
    const ownership = db
      .select()
      .from(courseOwnerships)
      .where(
        and(
          eq(courseOwnerships.courseId, sessionRow.courseId),
          eq(courseOwnerships.userId, ctx.user.id),
        ),
      )
      .all()[0]
    if (!ownership) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "Only course owners can control this session",
      })
    }
    return next({
      ctx: {
        ...ctx,
        session: sessionRow satisfies Session,
        ownership: ownership satisfies CourseOwnership,
      },
    })
  })

export const sessionParticipantProcedure = protectedProcedure
  .input(z.object({ sessionId: z.string().min(1) }))
  .use(async ({ ctx, input, next }) => {
    const sessionRow = db
      .select()
      .from(sessions)
      .where(eq(sessions.id, input.sessionId))
      .all()[0]
    if (!sessionRow) {
      throw new TRPCError({ code: "NOT_FOUND", message: "Session not found" })
    }

    const owner = db
      .select({ role: courseOwnerships.role })
      .from(courseOwnerships)
      .where(
        and(
          eq(courseOwnerships.courseId, sessionRow.courseId),
          eq(courseOwnerships.userId, ctx.user.id),
        ),
      )
      .all()[0]

    const presenter = db
      .select({ userId: sessionPresenters.userId })
      .from(sessionPresenters)
      .where(
        and(
          eq(sessionPresenters.sessionId, sessionRow.id),
          eq(sessionPresenters.userId, ctx.user.id),
        ),
      )
      .all()[0]

    const enrollment = db
      .select({ status: courseEnrollments.status })
      .from(courseEnrollments)
      .where(
        and(
          eq(courseEnrollments.courseId, sessionRow.courseId),
          or(
            eq(courseEnrollments.userId, ctx.user.id),
            eq(courseEnrollments.invitedEmail, ctx.user.email),
          ),
          eq(courseEnrollments.status, "active"),
        ),
      )
      .all()[0]

    const role = owner
      ? "owner"
      : presenter
      ? "presenter"
      : enrollment
      ? "student"
      : null

    if (!role) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "Not allowed to access this session",
      })
    }

    return next({
      ctx: {
        ...ctx,
        session: sessionRow satisfies Session,
        participantRole: role,
      },
    })
  })

export const sessionLecturerProcedure = sessionParticipantProcedure.use(
  async ({ ctx, next }) => {
    if (ctx.participantRole !== "owner" && ctx.participantRole !== "presenter") {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "Only owners and presenters can perform this action",
      })
    }
    return next({ ctx })
  },
)
