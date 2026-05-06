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
import type { SessionRecording } from "#/server/db/schema"

export const Route = createFileRoute(
  "/_authed/sessions/$sessionId/recording",
)({
  component: RecordingPage,
})

function RecordingPage() {
  const { sessionId } = Route.useParams()
  const trpc = useTRPC()
  const detail = useQuery(trpc.session.get.queryOptions({ sessionId }))
  const recordings = useQuery({
    ...trpc.session.listRecordings.queryOptions({ sessionId }),
    refetchInterval: (q) => {
      const rs = q.state.data?.recordings
      return rs?.some(
        (r) => r.status === "recording" || r.status === "processing",
      )
        ? 5_000
        : false
    },
    refetchIntervalInBackground: false,
  })

  if (detail.isLoading) {
    return <div className="text-sm text-muted-foreground">Loading…</div>
  }
  if (detail.error || !detail.data) {
    return (
      <div className="rounded-md border border-destructive/40 p-4 text-sm text-destructive">
        {detail.error?.message ?? "Session unavailable"}
      </div>
    )
  }

  const { session, role } = detail.data
  const canSeeErrors = role === "owner" || role === "presenter"
  const rows = recordings.data?.recordings ?? []

  return (
    <div className="space-y-8">
      <div>
        <Link
          to="/sessions/$sessionId"
          params={{ sessionId }}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← Back to session
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-semibold tracking-tight">
            {session.title} · Recordings
          </h1>
          <Badge variant="outline" className="uppercase tracking-wide">
            {session.status}
          </Badge>
        </div>
      </div>

      {recordings.isLoading ? (
        <div className="text-sm text-muted-foreground">Loading recordings…</div>
      ) : rows.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No recordings yet</CardTitle>
            <CardDescription>
              Recordings appear here once a lecturer starts and stops one
              during a live session.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="space-y-6">
          {rows.map((r) => (
            <RecordingCard
              key={r.id}
              recording={r}
              canSeeErrors={canSeeErrors}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function statusBadgeVariant(
  status: SessionRecording["status"],
): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "ready":
      return "default"
    case "processing":
      return "secondary"
    case "recording":
      return "destructive"
    case "failed":
      return "destructive"
  }
}

function formatDuration(startedAt: Date, endedAt: Date | null): string | null {
  if (!endedAt) return null
  const ms = endedAt.getTime() - startedAt.getTime()
  if (ms < 1000) return "—"
  const totalSeconds = Math.round(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`
}

function RecordingCard({
  recording,
  canSeeErrors,
}: {
  recording: SessionRecording
  canSeeErrors: boolean
}) {
  const { idx, status, startedAt, endedAt, fileUrl, errorMessage } = recording
  const duration = formatDuration(startedAt, endedAt)
  const failedClass =
    status === "failed" ? "border-destructive/40" : undefined

  return (
    <Card className={failedClass}>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-3">
          <CardTitle>Recording {idx}</CardTitle>
          <Badge
            variant={statusBadgeVariant(status)}
            className="uppercase tracking-wide"
          >
            {status}
          </Badge>
        </div>
        <CardDescription>
          Started {startedAt.toLocaleString()}
          {duration ? ` · Duration ${duration}` : null}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {status === "ready" && fileUrl ? (
          <div className="space-y-3">
            <div className="rounded-lg border bg-black">
              <video
                src={fileUrl}
                controls
                className="aspect-video w-full rounded-lg"
                preload="metadata"
              >
                Your browser doesn't support HTML5 video.
              </video>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button asChild variant="outline" size="sm">
                <a href={fileUrl} download>
                  Download
                </a>
              </Button>
              <a
                className="text-xs text-muted-foreground underline"
                href={fileUrl}
                target="_blank"
                rel="noreferrer"
              >
                Open source
              </a>
            </div>
          </div>
        ) : status === "processing" ? (
          <div className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <span className="relative inline-flex h-2 w-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-amber-400" />
              <span className="relative h-2 w-2 rounded-full bg-amber-400" />
            </span>
            Finalising file — this page is polling automatically.
          </div>
        ) : status === "recording" ? (
          <div className="text-sm text-muted-foreground">
            Still in progress — refresh after the lecturer stops it.
          </div>
        ) : status === "failed" ? (
          <div className="space-y-1 text-sm text-destructive">
            <div>This recording failed to finalise.</div>
            {canSeeErrors && errorMessage ? (
              <div className="text-xs text-muted-foreground">
                Reason: {errorMessage}
              </div>
            ) : null}
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
