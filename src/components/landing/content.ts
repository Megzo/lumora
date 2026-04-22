export const LANDING_PATHS = ["/", "/1", "/2", "/3", "/4", "/5"] as const
export type LandingPath = (typeof LANDING_PATHS)[number]

export type Feature = {
  title: string
  body: string
}

export type Step = {
  title: string
  body: string
}

export const PRODUCT = {
  name: "Lumora",
  tagline: "Teach live. Replay forever.",
  sub: "Schedule live video sessions, invite students by email, and every minute is recorded automatically — playback starts the moment you end the stream.",
  primaryCta: { label: "Start teaching", to: "/register" },
  secondaryCta: { label: "Sign in", to: "/login" },
}

export const FEATURES: Feature[] = [
  {
    title: "HD live classrooms",
    body: "LiveKit-powered video for up to hundreds of students at once, with low-latency audio and a side chat that doesn't interrupt the speaker.",
  },
  {
    title: "Recording that just works",
    body: "Each session is captured automatically. When you hit end, the recording is ready minutes later — no upload, no post-processing, no lost lectures.",
  },
  {
    title: "Invite by email",
    body: "Type a list of student emails. Registered users join instantly; unknown addresses get a sign-up link and are activated the moment they accept.",
  },
  {
    title: "Co-hosts and guests",
    body: "Bring in a co-teacher or a guest speaker for a single session. They get publish-rights just for that room, nothing more.",
  },
]

export const STEPS: Step[] = [
  {
    title: "Create a course",
    body: "Give it a name, a short description, and you're its first admin.",
  },
  {
    title: "Invite students",
    body: "Paste a list of emails. Existing users are enrolled on the spot; new ones get a link.",
  },
  {
    title: "Schedule a session",
    body: "Pick a start and end time. Students see it on their dashboard.",
  },
  {
    title: "Go live, hit end",
    body: "Stream in HD. When the class ends the recording is auto-saved and linked on the course page.",
  },
]
