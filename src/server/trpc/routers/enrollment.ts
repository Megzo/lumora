import { and, eq, sql } from "drizzle-orm"
import { nanoid } from "nanoid"
import { z } from "zod"

import { db } from "#/server/db"
import {
  courseEnrollments,
  courses,
  users,
} from "#/server/db/schema"
import {
  getAppUrl,
  getResend,
  isResendConfigured,
  RESEND_FROM,
} from "#/server/email/client"
import { InviteStudent } from "#/server/email/templates/InviteStudent"
import { courseOwnerProcedure } from "../procedures"
import { createTRPCRouter, protectedProcedure } from "../trpc"

const emailListSchema = z
  .array(z.string().trim().email())
  .min(1)
  .max(200)
  .transform((list) =>
    Array.from(new Set(list.map((e) => e.toLowerCase()))),
  )

export type InviteResultRow = {
  email: string
  status: "active" | "pending" | "already_enrolled"
  userId: string | null
  enrollmentId: string
}

export const enrollmentRouter = createTRPCRouter({
  listMine: protectedProcedure.query(({ ctx }) => {
    return db
      .select({
        courseId: courseEnrollments.courseId,
        title: courses.title,
        status: courseEnrollments.status,
        createdAt: courseEnrollments.createdAt,
      })
      .from(courseEnrollments)
      .innerJoin(courses, eq(courses.id, courseEnrollments.courseId))
      .where(eq(courseEnrollments.userId, ctx.user.id))
      .all()
  }),

  listForCourse: courseOwnerProcedure.query(({ input }) => {
      return db
        .select({
          id: courseEnrollments.id,
          invitedEmail: courseEnrollments.invitedEmail,
          userId: courseEnrollments.userId,
          status: courseEnrollments.status,
          createdAt: courseEnrollments.createdAt,
          userName: users.name,
        })
        .from(courseEnrollments)
        .leftJoin(users, eq(users.id, courseEnrollments.userId))
        .where(eq(courseEnrollments.courseId, input.courseId))
        .all()
    }),

  inviteStudents: courseOwnerProcedure
    .input(z.object({ emails: emailListSchema }))
    .mutation(async ({
      ctx,
      input,
    }): Promise<{ results: InviteResultRow[]; emailed: number }> => {
      const results: InviteResultRow[] = []
      const pendingToEmail: Array<{
        email: string
        enrollmentId: string
      }> = []

      for (const email of input.emails) {
        const existingEnrollment = db
          .select()
          .from(courseEnrollments)
          .where(
            and(
              eq(courseEnrollments.courseId, input.courseId),
              sql`lower(${courseEnrollments.invitedEmail}) = ${email}`,
            ),
          )
          .all()[0]

        if (existingEnrollment) {
          results.push({
            email,
            status: "already_enrolled",
            userId: existingEnrollment.userId,
            enrollmentId: existingEnrollment.id,
          })
          continue
        }

        const user = db
          .select({ id: users.id })
          .from(users)
          .where(eq(users.email, email))
          .all()[0]

        const id = nanoid()
        if (user) {
          db.insert(courseEnrollments)
            .values({
              id,
              courseId: input.courseId,
              userId: user.id,
              invitedEmail: email,
              status: "active",
            })
            .run()
          results.push({
            email,
            status: "active",
            userId: user.id,
            enrollmentId: id,
          })
        } else {
          db.insert(courseEnrollments)
            .values({
              id,
              courseId: input.courseId,
              userId: null,
              invitedEmail: email,
              status: "pending",
            })
            .run()
          results.push({
            email,
            status: "pending",
            userId: null,
            enrollmentId: id,
          })
          pendingToEmail.push({ email, enrollmentId: id })
        }
      }

      let emailed = 0
      if (pendingToEmail.length > 0 && isResendConfigured()) {
        const appUrl = getAppUrl()
        const redirectPath = `/courses/${input.courseId}`
        const redirectUrl = `${appUrl}/register?redirect_url=${encodeURIComponent(
          redirectPath,
        )}`
        const resend = getResend()

        const sends = await Promise.allSettled(
          pendingToEmail.map((row) =>
            resend.emails.send({
              from: RESEND_FROM,
              to: row.email,
              subject: `You're invited to ${ctx.course.title} on Lumora`,
              react: InviteStudent({
                appName: "Lumora",
                courseTitle: ctx.course.title,
                inviterName: ctx.user.name,
                inviterEmail: ctx.user.email,
                registerUrl: redirectUrl,
              }),
            }),
          ),
        )
        for (const s of sends) {
          if (s.status === "fulfilled" && !s.value.error) emailed += 1
          else if (
            s.status === "rejected" ||
            (s.status === "fulfilled" && s.value.error)
          ) {
            console.error(
              "[resend] invite email failed:",
              s.status === "rejected" ? s.reason : s.value.error,
            )
          }
        }
      } else if (pendingToEmail.length > 0) {
        console.warn(
          `[resend] not configured — ${pendingToEmail.length} pending invite(s) created without email. Set RESEND_API_KEY to enable.`,
        )
      }

      return { results, emailed }
    }),

  removeInvite: courseOwnerProcedure
    .input(z.object({ enrollmentId: z.string().min(1) }))
    .mutation(({ input }) => {
      db.delete(courseEnrollments)
        .where(
          and(
            eq(courseEnrollments.id, input.enrollmentId),
            eq(courseEnrollments.courseId, input.courseId),
          ),
        )
        .run()
      return { ok: true as const }
    }),
})
