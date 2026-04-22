import { TRPCError } from "@trpc/server"
import { and, desc, eq } from "drizzle-orm"
import { nanoid } from "nanoid"
import { z } from "zod"

import { db } from "#/server/db"
import {
  courseEnrollments,
  courseOwnerships,
  courses,
  users,
  type CourseOwnershipRole,
  type UserRole,
} from "#/server/db/schema"
import {
  courseAdminProcedure,
  courseOwnerProcedure,
} from "../procedures"
import { createTRPCRouter, protectedProcedure } from "../trpc"

const canCreateCourses: ReadonlyArray<UserRole> = ["creator", "admin"]

export const courseRouter = createTRPCRouter({
  // Role-filtered list for the dashboard.
  listMine: protectedProcedure.query(({ ctx }) => {
    if (canCreateCourses.includes(ctx.user.role)) {
      const rows = db
        .select({
          id: courses.id,
          title: courses.title,
          description: courses.description,
          createdAt: courses.createdAt,
          ownershipRole: courseOwnerships.role,
        })
        .from(courseOwnerships)
        .innerJoin(courses, eq(courses.id, courseOwnerships.courseId))
        .where(eq(courseOwnerships.userId, ctx.user.id))
        .orderBy(desc(courses.createdAt))
        .all()
      return rows.map((r) => ({
        ...r,
        relation: r.ownershipRole as CourseOwnershipRole,
      }))
    }

    const rows = db
      .select({
        id: courses.id,
        title: courses.title,
        description: courses.description,
        createdAt: courses.createdAt,
        enrollmentStatus: courseEnrollments.status,
      })
      .from(courseEnrollments)
      .innerJoin(courses, eq(courses.id, courseEnrollments.courseId))
      .where(
        and(
          eq(courseEnrollments.userId, ctx.user.id),
          eq(courseEnrollments.status, "active"),
        ),
      )
      .orderBy(desc(courses.createdAt))
      .all()
    return rows.map((r) => ({ ...r, relation: "student" as const }))
  }),

  create: protectedProcedure
    .input(
      z.object({
        title: z.string().trim().min(1).max(200),
        description: z.string().trim().max(10_000).default(""),
      }),
    )
    .mutation(({ ctx, input }) => {
      if (!canCreateCourses.includes(ctx.user.role)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only creators or admins can create courses",
        })
      }
      const id = nanoid()
      db.insert(courses)
        .values({
          id,
          title: input.title,
          description: input.description,
          createdBy: ctx.user.id,
        })
        .run()
      db.insert(courseOwnerships)
        .values({
          courseId: id,
          userId: ctx.user.id,
          role: "admin",
        })
        .run()
      return { id }
    }),

  get: protectedProcedure
    .input(z.object({ courseId: z.string().min(1) }))
    .query(({ ctx, input }) => {
      const course = db
        .select()
        .from(courses)
        .where(eq(courses.id, input.courseId))
        .all()[0]
      if (!course) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Course not found" })
      }

      const ownership = db
        .select({ role: courseOwnerships.role })
        .from(courseOwnerships)
        .where(
          and(
            eq(courseOwnerships.courseId, course.id),
            eq(courseOwnerships.userId, ctx.user.id),
          ),
        )
        .all()[0]

      const enrollment = db
        .select({ status: courseEnrollments.status })
        .from(courseEnrollments)
        .where(
          and(
            eq(courseEnrollments.courseId, course.id),
            eq(courseEnrollments.userId, ctx.user.id),
            eq(courseEnrollments.status, "active"),
          ),
        )
        .all()[0]

      const relation = ownership
        ? ownership.role
        : enrollment
        ? ("student" as const)
        : null
      if (!relation) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "No access to this course",
        })
      }

      return {
        course,
        relation,
      }
    }),

  update: courseOwnerProcedure
    .input(
      z.object({
        title: z.string().trim().min(1).max(200).optional(),
        description: z.string().trim().max(10_000).optional(),
      }),
    )
    .mutation(({ input }) => {
      const patch: Partial<{ title: string; description: string }> = {}
      if (input.title !== undefined) patch.title = input.title
      if (input.description !== undefined) patch.description = input.description
      if (Object.keys(patch).length === 0) return { updated: false }
      db.update(courses).set(patch).where(eq(courses.id, input.courseId)).run()
      return { updated: true }
    }),

  listOwners: courseOwnerProcedure.query(({ input }) => {
      return db
        .select({
          userId: users.id,
          email: users.email,
          name: users.name,
          role: courseOwnerships.role,
        })
        .from(courseOwnerships)
        .innerJoin(users, eq(users.id, courseOwnerships.userId))
        .where(eq(courseOwnerships.courseId, input.courseId))
        .orderBy(courseOwnerships.role)
        .all()
    }),

  addCoHost: courseAdminProcedure
    .input(
      z.object({
        email: z.string().trim().email().transform((s) => s.toLowerCase()),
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
      const existing = db
        .select()
        .from(courseOwnerships)
        .where(
          and(
            eq(courseOwnerships.courseId, input.courseId),
            eq(courseOwnerships.userId, target.id),
          ),
        )
        .all()[0]
      if (existing) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "Already an owner of this course",
        })
      }
      db.insert(courseOwnerships)
        .values({
          courseId: input.courseId,
          userId: target.id,
          role: "co_host",
        })
        .run()
      return { ok: true as const }
    }),
})
