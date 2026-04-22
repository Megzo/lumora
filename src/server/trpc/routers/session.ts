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
  sessionOwnerProcedure,
  sessionParticipantProcedure,
} from "../procedures"
import { createTRPCRouter, protectedProcedure } from "../trpc"
import { getLivekitUrl, getRoomService } from "#/server/livekit/client"
import {
  isAzureEgressConfigured,
  startRoomRecording,
  stopRecordingAndWait,
} from "#/server/livekit/egress"
import { buildAccessToken } from "#/server/livekit/tokens"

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

  start: sessionOwnerProcedure.mutation(async ({ ctx }) => {
    const { session } = ctx
    const roomSvc = getRoomService()
    try {
      await roomSvc.createRoom({
        name: session.livekitRoomName,
        emptyTimeout: 5 * 60,
        departureTimeout: 60,
      })
    } catch (err) {
      const msg = err instanceof Error ? err.message : ""
      if (!/already exists/i.test(msg)) throw err
    }

    let egressId: string | null = null
    if (isAzureEgressConfigured()) {
      try {
        egressId = await startRoomRecording(session.livekitRoomName)
      } catch (err) {
        // Recording is non-fatal; session still goes live.
        if (process.env.NODE_ENV !== "production") {
          console.error("[egress] start failed:", err)
        }
      }
    }

    db.update(sessions)
      .set({
        status: "live",
        ...(egressId ? { livekitEgressId: egressId } : {}),
      })
      .where(eq(sessions.id, session.id))
      .run()
    return {
      ok: true as const,
      sessionId: session.id,
      recording: Boolean(egressId),
    }
  }),

  end: sessionOwnerProcedure.mutation(({ ctx }) => {
    const { session } = ctx

    db.update(sessions)
      .set({ status: "ended" })
      .where(eq(sessions.id, session.id))
      .run()

    const egressId = session.livekitEgressId
    if (egressId) {
      // Fire-and-forget: poll egress status in the background. Clients
      // call getRecordingStatus to watch for the URL.
      void (async () => {
        const url = await stopRecordingAndWait(egressId).catch(
          (err) => {
            console.error("[egress] stop/poll failed:", err)
            return null
          },
        )
        if (url) {
          db.update(sessions)
            .set({ recordingUrl: url })
            .where(eq(sessions.id, session.id))
            .run()
        }
      })()
    }

    return { ok: true as const }
  }),

  getRecordingStatus: sessionParticipantProcedure.query(({ ctx }) => {
    return {
      status: ctx.session.status,
      recordingUrl: ctx.session.recordingUrl,
      hasEgress: Boolean(ctx.session.livekitEgressId),
    }
  }),

  getAccessToken: sessionParticipantProcedure.query(async ({ ctx }) => {
    const role: "owner" | "presenter" | "student" =
      ctx.participantRole === "owner"
        ? "owner"
        : ctx.participantRole === "presenter"
        ? "presenter"
        : "student"
    const token = await buildAccessToken({
      userId: ctx.user.id,
      userName: ctx.user.name,
      roomName: ctx.session.livekitRoomName,
      role,
    })
    return {
      token,
      url: getLivekitUrl(),
      role,
      roomName: ctx.session.livekitRoomName,
    }
  }),
})
