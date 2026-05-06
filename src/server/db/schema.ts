import { sql } from "drizzle-orm"
import {
  check,
  integer,
  primaryKey,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core"

const timestamp = (name: string) =>
  integer(name, { mode: "timestamp_ms" }).notNull()

export const users = sqliteTable(
  "users",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull(),
    name: text("name").notNull(),
    passwordHash: text("password_hash").notNull(),
    role: text("role", { enum: ["creator", "student", "admin"] })
      .notNull()
      .default("student"),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()),
  },
  (t) => [uniqueIndex("users_email_unique").on(t.email)],
)

export const authSessions = sqliteTable("auth_sessions", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").$defaultFn(() => new Date()),
})

export const courses = sqliteTable("courses", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  createdBy: text("created_by")
    .notNull()
    .references(() => users.id, { onDelete: "restrict" }),
  createdAt: timestamp("created_at").$defaultFn(() => new Date()),
})

export const courseOwnerships = sqliteTable(
  "course_ownerships",
  {
    courseId: text("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: text("role", { enum: ["admin", "co_host"] }).notNull(),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()),
  },
  (t) => [primaryKey({ columns: [t.courseId, t.userId] })],
)

export const courseEnrollments = sqliteTable(
  "course_enrollments",
  {
    id: text("id").primaryKey(),
    courseId: text("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    userId: text("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    invitedEmail: text("invited_email").notNull(),
    status: text("status", { enum: ["pending", "active"] })
      .notNull()
      .default("pending"),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()),
  },
  (t) => [
    uniqueIndex("enrollments_course_email_unique").on(
      t.courseId,
      t.invitedEmail,
    ),
  ],
)

export const sessions = sqliteTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    courseId: text("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    scheduledStart: timestamp("scheduled_start"),
    scheduledEnd: timestamp("scheduled_end"),
    livekitRoomName: text("livekit_room_name").notNull(),
    status: text("status", { enum: ["scheduled", "live", "ended"] })
      .notNull()
      .default("scheduled"),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()),
  },
  (t) => [
    uniqueIndex("sessions_livekit_room_unique").on(t.livekitRoomName),
    check(
      "sessions_scheduled_order",
      sql`${t.scheduledEnd} >= ${t.scheduledStart}`,
    ),
  ],
)

export const sessionRecordings = sqliteTable(
  "session_recordings",
  {
    id: text("id").primaryKey(),
    sessionId: text("session_id")
      .notNull()
      .references(() => sessions.id, { onDelete: "cascade" }),
    livekitEgressId: text("livekit_egress_id").notNull(),
    idx: integer("idx").notNull(),
    status: text("status", {
      enum: ["recording", "processing", "ready", "failed"],
    })
      .notNull()
      .default("recording"),
    filepath: text("filepath").notNull(),
    fileUrl: text("file_url"),
    errorMessage: text("error_message"),
    startedAt: timestamp("started_at").$defaultFn(() => new Date()),
    endedAt: integer("ended_at", { mode: "timestamp_ms" }),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()),
  },
  (t) => [
    uniqueIndex("recordings_session_idx_unique").on(t.sessionId, t.idx),
    uniqueIndex("recordings_egress_unique").on(t.livekitEgressId),
  ],
)

export const sessionPresenters = sqliteTable(
  "session_presenters",
  {
    sessionId: text("session_id")
      .notNull()
      .references(() => sessions.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()),
  },
  (t) => [primaryKey({ columns: [t.sessionId, t.userId] })],
)

export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type UserRole = User["role"]

export type AuthSession = typeof authSessions.$inferSelect

export type Course = typeof courses.$inferSelect
export type NewCourse = typeof courses.$inferInsert

export type CourseOwnership = typeof courseOwnerships.$inferSelect
export type CourseOwnershipRole = CourseOwnership["role"]

export type CourseEnrollment = typeof courseEnrollments.$inferSelect
export type EnrollmentStatus = CourseEnrollment["status"]

export type Session = typeof sessions.$inferSelect
export type NewSession = typeof sessions.$inferInsert
export type SessionStatus = Session["status"]

export type SessionPresenter = typeof sessionPresenters.$inferSelect

export type SessionRecording = typeof sessionRecordings.$inferSelect
export type NewSessionRecording = typeof sessionRecordings.$inferInsert
export type SessionRecordingStatus = SessionRecording["status"]
