import { TRPCError } from "@trpc/server"
import { and, asc, eq } from "drizzle-orm"
import { nanoid } from "nanoid"
import { z } from "zod"

import { db } from "#/server/db"
import {
  courseEnrollments,
  courseOwnerships,
  sessionPresenters,
  sessions,
  users,
} from "#/server/db/schema"
import {
  courseOwnerProcedure,
  sessionParticipantProcedure,
} from "../procedures"
import { createTRPCRouter, protectedProcedure } from "../trpc"

const scheduleShape = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(10_000).default(""),
  scheduledStart: z.coerce.date(),
  scheduledEnd: z.coerce.date(),
})

export const sessionRouter = createTRPCRouter({
  listByCourse: protectedProcedure
    .input(z.object({ courseId: z.string().min(1) }))
    .query(({ ctx, input }) => {
      // Must be an owner or an active enrollee to see the course's sessions.
      const owner = db
        .select({ role: courseOwnerships.role })
        .from(courseOwnerships)
        .where(
          and(
            eq(courseOwnerships.courseId, input.courseId),
            eq(courseOwnerships.userId, ctx.user.id),
          ),
        )
        .all()[0]
      const enrollment = db
        .select({ status: courseEnrollments.status })
        .from(courseEnrollments)
        .where(
          and(
            eq(courseEnrollments.courseId, input.courseId),
            eq(courseEnrollments.userId, ctx.user.id),
            eq(courseEnrollments.status, "active"),
          ),
        )
        .all()[0]
      if (!owner && !enrollment) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "No access to this course",
        })
      }

      return db
        .select()
        .from(sessions)
        .where(eq(sessions.courseId, input.courseId))
        .orderBy(asc(sessions.scheduledStart))
        .all()
    }),

  get: sessionParticipantProcedure.query(({ ctx }) => {
    return { session: ctx.session, role: ctx.participantRole }
  }),

  create: courseOwnerProcedure
    .input(scheduleShape)
    .mutation(({ input }) => {
      if (input.scheduledEnd.getTime() < input.scheduledStart.getTime()) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "End time must be after start time",
        })
      }
      const id = nanoid()
      db.insert(sessions)
        .values({
          id,
          courseId: input.courseId,
          title: input.title,
          description: input.description,
          scheduledStart: input.scheduledStart,
          scheduledEnd: input.scheduledEnd,
          livekitRoomName: `session-${nanoid(12)}`,
          status: "scheduled",
        })
        .run()
      return { id }
    }),

  update: courseOwnerProcedure
    .input(
      z.object({
        sessionId: z.string().min(1),
        title: z.string().trim().min(1).max(200).optional(),
        description: z.string().trim().max(10_000).optional(),
        scheduledStart: z.coerce.date().optional(),
        scheduledEnd: z.coerce.date().optional(),
      }),
    )
    .mutation(({ input }) => {
      const existing = db
        .select()
        .from(sessions)
        .where(
          and(
            eq(sessions.id, input.sessionId),
            eq(sessions.courseId, input.courseId),
          ),
        )
        .all()[0]
      if (!existing) {
        throw new TRPCError({ code: "NOT_FOUND" })
      }
      const patch: Partial<{
        title: string
        description: string
        scheduledStart: Date
        scheduledEnd: Date
      }> = {}
      if (input.title !== undefined) patch.title = input.title
      if (input.description !== undefined) patch.description = input.description
      if (input.scheduledStart !== undefined)
        patch.scheduledStart = input.scheduledStart
      if (input.scheduledEnd !== undefined)
        patch.scheduledEnd = input.scheduledEnd

      const start = patch.scheduledStart ?? existing.scheduledStart
      const end = patch.scheduledEnd ?? existing.scheduledEnd
      if (end.getTime() < start.getTime()) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "End time must be after start time",
        })
      }

      if (Object.keys(patch).length === 0) return { updated: false }
      db.update(sessions).set(patch).where(eq(sessions.id, input.sessionId)).run()
      return { updated: true }
    }),

  addPresenter: courseOwnerProcedure
    .input(
      z.object({
        sessionId: z.string().min(1),
        email: z
          .string()
          .trim()
          .email()
          .transform((s) => s.toLowerCase()),
      }),
    )
    .mutation(({ input }) => {
      const target = db
        .select()
        .from(users)
        .where(eq(users.email, input.email))
        .all()[0]
      if (!target) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "No registered user with that email",
        })
      }
      const sessionRow = db
        .select({ id: sessions.id })
        .from(sessions)
        .where(
          and(
            eq(sessions.id, input.sessionId),
            eq(sessions.courseId, input.courseId),
          ),
        )
        .all()[0]
      if (!sessionRow) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Session not found" })
      }
      const existing = db
        .select()
        .from(sessionPresenters)
        .where(
          and(
            eq(sessionPresenters.sessionId, input.sessionId),
            eq(sessionPresenters.userId, target.id),
          ),
        )
        .all()[0]
      if (existing) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "Already a presenter of this session",
        })
      }
      db.insert(sessionPresenters)
        .values({ sessionId: input.sessionId, userId: target.id })
        .run()
      return { ok: true as const }
    }),

  listPresenters: courseOwnerProcedure
    .input(z.object({ sessionId: z.string().min(1) }))
    .query(({ input }) => {
      return db
        .select({
          userId: users.id,
          email: users.email,
          name: users.name,
        })
        .from(sessionPresenters)
        .innerJoin(users, eq(users.id, sessionPresenters.userId))
        .where(eq(sessionPresenters.sessionId, input.sessionId))
        .all()
    }),
})
