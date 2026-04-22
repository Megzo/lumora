import { and, eq, sql } from "drizzle-orm"
import { nanoid } from "nanoid"
import { z } from "zod"

import { db } from "#/server/db"
import {
  courseEnrollments,
  courses,
  users,
} from "#/server/db/schema"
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
    .mutation(({ input }): { results: InviteResultRow[] } => {
      const results: InviteResultRow[] = []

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
          // NOTE: Resend email send lands in step 10.
          results.push({
            email,
            status: "pending",
            userId: null,
            enrollmentId: id,
          })
        }
      }

      return { results }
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
