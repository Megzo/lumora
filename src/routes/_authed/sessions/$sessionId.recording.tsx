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

export const Route = createFileRoute(
  "/_authed/sessions/$sessionId/recording",
)({
  component: RecordingPage,
})

function RecordingPage() {
  const { sessionId } = Route.useParams()
  const trpc = useTRPC()
  const detail = useQuery(trpc.session.get.queryOptions({ sessionId }))
  const status = useQuery({
    ...trpc.session.getRecordingStatus.queryOptions({ sessionId }),
    // Poll every 5s while recording is still processing.
    refetchInterval: (q) => {
      const d = q.state.data
      if (!d) return 5_000
      if (d.recordingUrl) return false
      if (d.status !== "ended") return false
      return d.hasEgress ? 5_000 : false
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

  const { session } = detail.data
  const s = status.data
  const url = s?.recordingUrl ?? null
  const stillProcessing =
    s?.status === "ended" && s.hasEgress && !url
  const noRecording =
    s?.status === "ended" && !s.hasEgress && !url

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
            {session.title} · Recording
          </h1>
          <Badge variant="outline" className="uppercase tracking-wide">
            {session.status}
          </Badge>
        </div>
      </div>

      {url ? (
        <div className="rounded-lg border bg-black">
          <video
            src={url}
            controls
            className="aspect-video w-full rounded-lg"
            preload="metadata"
          >
            Your browser doesn't support HTML5 video.
          </video>
          <div className="px-4 py-2 text-xs text-muted-foreground">
            Source:{" "}
            <a
              className="underline"
              href={url}
              target="_blank"
              rel="noreferrer"
            >
              {url}
            </a>
          </div>
        </div>
      ) : stillProcessing ? (
        <Card>
          <CardHeader>
            <CardTitle>Recording is processing…</CardTitle>
            <CardDescription>
              LiveKit egress is finalising the file. This page is polling
              automatically — you can leave and come back later.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              <span className="relative inline-flex h-2 w-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-amber-400" />
                <span className="relative rounded-full bg-amber-400" />
              </span>
              {status.isFetching ? "Checking…" : "Waiting…"}
            </div>
          </CardContent>
        </Card>
      ) : noRecording ? (
        <Card>
          <CardHeader>
            <CardTitle>No recording for this session</CardTitle>
            <CardDescription>
              The session ended without an egress — either recording wasn't
              configured (Azure env vars missing) or it was never started.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>The session hasn't ended yet</CardTitle>
            <CardDescription>
              Recordings are finalised when the teacher ends the live stream.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link
                to="/sessions/$sessionId/live"
                params={{ sessionId }}
              >
                Join the live session
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
