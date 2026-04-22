import { createFileRoute, Link } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"

import { Badge } from "#/components/ui/badge"
import { Button } from "#/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "#/components/ui/card"
import { useTRPC } from "#/lib/trpc"

export const Route = createFileRoute("/_authed/sessions/$sessionId/")({
  component: SessionDetailPage,
})

function SessionDetailPage() {
  const { sessionId } = Route.useParams()
  const trpc = useTRPC()
  const query = useQuery(trpc.session.get.queryOptions({ sessionId }))

  if (query.isLoading) {
    return <div className="text-sm text-muted-foreground">Loading…</div>
  }
  if (query.error) {
    return (
      <div className="rounded-md border border-destructive/40 p-4 text-sm text-destructive">
        {query.error.message}
      </div>
    )
  }
  if (!query.data) return null

  const { session, role } = query.data
  const canControl = role === "owner"

  return (
    <div className="space-y-8">
      <div>
        <Link
          to="/courses/$courseId"
          params={{ courseId: session.courseId }}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← Back to course
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-semibold tracking-tight">
            {session.title}
          </h1>
          <Badge variant="outline" className="uppercase tracking-wide">
            {session.status}
          </Badge>
          <Badge variant="outline" className="uppercase tracking-wide">
            You: {role}
          </Badge>
        </div>
        <p className="mt-2 whitespace-pre-wrap text-muted-foreground">
          {session.description || "No description."}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Schedule</CardTitle>
          <CardDescription>
            Start: {session.scheduledStart.toLocaleString()} · End:{" "}
            {session.scheduledEnd.toLocaleString()}
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          LiveKit room: <code>{session.livekitRoomName}</code>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Live + recording</CardTitle>
          <CardDescription>
            {canControl
              ? "Open the live room to go on camera. Your session status flips to 'live' when you start."
              : "The live room is where the teacher streams. Join when they're online."}
            {" "}Recording playback (after the session ends) wires up in step 9.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button asChild>
            <Link
              to="/sessions/$sessionId/live"
              params={{ sessionId: session.id }}
            >
              {canControl ? "Open live room" : "Join live"}
            </Link>
          </Button>
          {session.recordingUrl ? (
            <Button asChild variant="outline">
              <a
                href={session.recordingUrl}
                target="_blank"
                rel="noreferrer"
              >
                Watch recording
              </a>
            </Button>
          ) : (
            <Button asChild variant="outline" disabled>
              <span aria-disabled className="opacity-60">
                No recording yet
              </span>
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
