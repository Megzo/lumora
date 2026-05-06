import { TRPCError } from "@trpc/server"
import { and, asc, desc, eq, inArray } from "drizzle-orm"
import { nanoid } from "nanoid"
import { z } from "zod"

import { db } from "#/server/db"
import {
  courseEnrollments,
  courseOwnerships,
  sessionPresenters,
  sessionRecordings,
  sessions,
  users,
  type SessionRecording,
} from "#/server/db/schema"
import {
  courseOwnerProcedure,
  sessionLecturerProcedure,
  sessionOwnerProcedure,
  sessionParticipantProcedure,
} from "../procedures"
import { createTRPCRouter, protectedProcedure } from "../trpc"
import { getLivekitUrl, getRoomService } from "#/server/livekit/client"
import {
  isAzureEgressConfigured,
  startRoomRecording,
  stopEgress,
  waitForEgressResult,
} from "#/server/livekit/egress"
import {
  recordingFilepath,
  sessionFolderSlug,
} from "#/server/livekit/recordingNaming"
import { buildAccessToken } from "#/server/livekit/tokens"

function finaliseEgressInBackground(recordingId: string, egressId: string) {
  void (async () => {
    const result = await waitForEgressResult(egressId).catch((err) => {
      console.error("[egress] poll threw:", err)
      return { ok: false as const, reason: "failed" as const }
    })
    if (result.ok) {
      db.update(sessionRecordings)
        .set({ status: "ready", fileUrl: result.url })
        .where(eq(sessionRecordings.id, recordingId))
        .run()
    } else {
      db.update(sessionRecordings)
        .set({ status: "failed", errorMessage: result.reason })
        .where(eq(sessionRecordings.id, recordingId))
        .run()
    }
  })()
}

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

    db.update(sessions)
      .set({ status: "live" })
      .where(eq(sessions.id, session.id))
      .run()
    return { ok: true as const, sessionId: session.id }
  }),

  end: sessionOwnerProcedure.mutation(async ({ ctx }) => {
    const { session } = ctx

    const active = db
      .select()
      .from(sessionRecordings)
      .where(
        and(
          eq(sessionRecordings.sessionId, session.id),
          eq(sessionRecordings.status, "recording"),
        ),
      )
      .all()[0]

    if (active) {
      await stopEgress(active.livekitEgressId)
      db.update(sessionRecordings)
        .set({ status: "processing", endedAt: new Date() })
        .where(eq(sessionRecordings.id, active.id))
        .run()
      finaliseEgressInBackground(active.id, active.livekitEgressId)
    }

    db.update(sessions)
      .set({ status: "ended" })
      .where(eq(sessions.id, session.id))
      .run()

    return { ok: true as const }
  }),

  startRecording: sessionLecturerProcedure.mutation(async ({ ctx }) => {
    const { session } = ctx
    if (session.status !== "live") {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "Session is not live",
      })
    }
    if (!isAzureEgressConfigured()) {
      throw new TRPCError({
        code: "PRECONDITION_FAILED",
        message: "Recording storage is not configured",
      })
    }

    const inFlight = db
      .select({ id: sessionRecordings.id })
      .from(sessionRecordings)
      .where(
        and(
          eq(sessionRecordings.sessionId, session.id),
          inArray(sessionRecordings.status, ["recording", "processing"]),
        ),
      )
      .all()[0]
    if (inFlight) {
      throw new TRPCError({
        code: "CONFLICT",
        message: "A recording is already in progress",
      })
    }

    const last = db
      .select({ idx: sessionRecordings.idx })
      .from(sessionRecordings)
      .where(eq(sessionRecordings.sessionId, session.id))
      .orderBy(desc(sessionRecordings.idx))
      .limit(1)
      .all()[0]
    const idx = (last?.idx ?? 0) + 1

    const slug = sessionFolderSlug(session)
    const filepath = recordingFilepath(slug, idx)

    let egressId: string
    try {
      const started = await startRoomRecording({
        roomName: session.livekitRoomName,
        filepath,
      })
      egressId = started.egressId
    } catch (err) {
      console.error("[egress] start failed:", err)
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message:
          err instanceof Error
            ? `Failed to start recording: ${err.message}`
            : "Failed to start recording",
      })
    }

    const recordingId = nanoid()
    db.insert(sessionRecordings)
      .values({
        id: recordingId,
        sessionId: session.id,
        livekitEgressId: egressId,
        idx,
        status: "recording",
        filepath,
      })
      .run()

    return { recordingId, idx, filepath }
  }),

  stopRecording: sessionLecturerProcedure
    .input(z.object({ recordingId: z.string().min(1).optional() }))
    .mutation(async ({ ctx, input }) => {
      const { session } = ctx

      const target = input.recordingId
        ? db
            .select()
            .from(sessionRecordings)
            .where(
              and(
                eq(sessionRecordings.id, input.recordingId),
                eq(sessionRecordings.sessionId, session.id),
              ),
            )
            .all()[0]
        : db
            .select()
            .from(sessionRecordings)
            .where(
              and(
                eq(sessionRecordings.sessionId, session.id),
                eq(sessionRecordings.status, "recording"),
              ),
            )
            .all()[0]

      if (!target) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Recording not found",
        })
      }
      if (target.status !== "recording") {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Recording is not active",
        })
      }

      await stopEgress(target.livekitEgressId)
      db.update(sessionRecordings)
        .set({ status: "processing", endedAt: new Date() })
        .where(eq(sessionRecordings.id, target.id))
        .run()
      finaliseEgressInBackground(target.id, target.livekitEgressId)

      return { ok: true as const, recordingId: target.id }
    }),

  listRecordings: sessionParticipantProcedure.query(({ ctx }) => {
    const rows = db
      .select()
      .from(sessionRecordings)
      .where(eq(sessionRecordings.sessionId, ctx.session.id))
      .orderBy(asc(sessionRecordings.idx))
      .all()

    if (ctx.participantRole === "student") {
      return {
        recordings: rows.map(
          (r): SessionRecording => ({ ...r, errorMessage: null }),
        ),
      }
    }
    return { recordings: rows }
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
