import { useEffect, useState } from "react"
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { CircleDotIcon, RadioIcon, SquareIcon } from "lucide-react"

import { LiveRoom } from "#/components/live/LiveRoom"
import { Badge } from "#/components/ui/badge"
import { Button } from "#/components/ui/button"
import { useTRPC } from "#/lib/trpc"

export const Route = createFileRoute("/_authed/sessions/$sessionId/live")({
  component: LivePage,
})

function LivePage() {
  const { sessionId } = Route.useParams()
  const navigate = useNavigate()
  const trpc = useTRPC()
  const qc = useQueryClient()

  const sessionQuery = useQuery(
    trpc.session.get.queryOptions({ sessionId }),
  )
  const tokenQuery = useQuery({
    ...trpc.session.getAccessToken.queryOptions({ sessionId }),
    staleTime: 60 * 1000, // 1 minute; tokens are 2h TTL
    retry: false,
  })

  const sessionStatus = sessionQuery.data?.session.status
  const recordingsQuery = useQuery({
    ...trpc.session.listRecordings.queryOptions({ sessionId }),
    refetchInterval: (q) => {
      const rs = q.state.data?.recordings
      if (rs?.some((r) => r.status === "recording" || r.status === "processing"))
        return 3_000
      return sessionStatus === "live" ? 5_000 : false
    },
    refetchIntervalInBackground: false,
  })

  const invalidateRecordings = () =>
    qc.invalidateQueries({
      queryKey: trpc.session.listRecordings.queryKey({ sessionId }),
    })

  const start = useMutation(
    trpc.session.start.mutationOptions({
      onSuccess: async () => {
        toast.success("Session started")
        await qc.invalidateQueries({
          queryKey: trpc.session.get.queryKey({ sessionId }),
        })
      },
      onError: (err) => toast.error(err.message),
    }),
  )

  const end = useMutation(
    trpc.session.end.mutationOptions({
      onSuccess: async () => {
        toast.success("Session ended")
        await Promise.all([
          qc.invalidateQueries({
            queryKey: trpc.session.get.queryKey({ sessionId }),
          }),
          invalidateRecordings(),
        ])
        navigate({ to: "/sessions/$sessionId", params: { sessionId } })
      },
      onError: (err) => toast.error(err.message),
    }),
  )

  const startRecording = useMutation(
    trpc.session.startRecording.mutationOptions({
      onSuccess: async (data) => {
        toast.success(`Recording ${data.idx} started`)
        await invalidateRecordings()
      },
      onError: (err) => toast.error(err.message),
    }),
  )

  const stopRecording = useMutation(
    trpc.session.stopRecording.mutationOptions({
      onSuccess: async () => {
        toast.success("Recording stopped — finalising file")
        await invalidateRecordings()
      },
      onError: (err) => toast.error(err.message),
    }),
  )

  // LiveKit components need the browser; delay mount until hydration.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  if (sessionQuery.isLoading || tokenQuery.isLoading) {
    return (
      <div className="flex h-[40vh] items-center justify-center text-sm text-muted-foreground">
        Connecting…
      </div>
    )
  }
  if (sessionQuery.error || !sessionQuery.data) {
    return (
      <div className="rounded-md border border-destructive/40 p-4 text-sm text-destructive">
        {sessionQuery.error?.message ?? "Session not available"}
      </div>
    )
  }
  if (tokenQuery.error || !tokenQuery.data) {
    return (
      <div className="space-y-4">
        <div className="rounded-md border border-destructive/40 p-4 text-sm text-destructive">
          Couldn't issue a LiveKit token: {tokenQuery.error?.message}
        </div>
        <p className="text-sm text-muted-foreground">
          This is usually because <code>LIVEKIT_API_KEY</code>,{" "}
          <code>LIVEKIT_API_SECRET</code> and <code>LIVEKIT_URL</code> are not
          set to a real LiveKit project. Set them in your <code>.env</code>,
          restart the dev server, and reload.
        </p>
        <Button asChild variant="outline">
          <Link
            to="/sessions/$sessionId"
            params={{ sessionId }}
          >
            ← Back to session
          </Link>
        </Button>
      </div>
    )
  }

  const { session, role: participantRole } = sessionQuery.data
  const { token, url, role } = tokenQuery.data
  const isOwner = participantRole === "owner"
  const canRecord =
    participantRole === "owner" || participantRole === "presenter"
  const activeRecording = recordingsQuery.data?.recordings.find(
    (r) => r.status === "recording",
  )

  return (
    <div className="-mx-6 -my-8 flex h-[calc(100vh-3.5rem)] flex-col">
      <div className="flex flex-wrap items-center gap-3 border-b px-6 py-3">
        <Link
          to="/sessions/$sessionId"
          params={{ sessionId }}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← Exit
        </Link>
        <div className="flex-1">
          <div className="font-medium">{session.title}</div>
          <div className="text-xs text-muted-foreground">
            Room <code>{session.livekitRoomName}</code>
          </div>
        </div>
        <Badge variant="outline" className="uppercase tracking-wide">
          {session.status}
        </Badge>
        <Badge variant="outline" className="uppercase tracking-wide">
          you: {role}
        </Badge>
        {activeRecording && (
          <Badge
            variant="destructive"
            className="gap-1.5 uppercase tracking-wide"
          >
            <span className="relative inline-flex h-2 w-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-white/70" />
              <span className="relative h-2 w-2 rounded-full bg-white" />
            </span>
            REC · Recording {activeRecording.idx}
          </Badge>
        )}
        {isOwner && session.status !== "live" && (
          <Button
            size="sm"
            onClick={() => start.mutate({ sessionId })}
            disabled={start.isPending}
          >
            <CircleDotIcon aria-hidden />
            {start.isPending ? "Starting…" : "Go live"}
          </Button>
        )}
        {canRecord && session.status === "live" && !activeRecording && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => startRecording.mutate({ sessionId })}
            disabled={startRecording.isPending}
          >
            <RadioIcon aria-hidden />
            {startRecording.isPending ? "Starting…" : "Start recording"}
          </Button>
        )}
        {canRecord && session.status === "live" && activeRecording && (
          <Button
            size="sm"
            variant="destructive"
            onClick={() =>
              stopRecording.mutate({
                sessionId,
                recordingId: activeRecording.id,
              })
            }
            disabled={stopRecording.isPending}
          >
            <SquareIcon aria-hidden />
            {stopRecording.isPending ? "Stopping…" : "Stop recording"}
          </Button>
        )}
        {isOwner && session.status === "live" && (
          <Button
            size="sm"
            variant="destructive"
            onClick={() => end.mutate({ sessionId })}
            disabled={end.isPending}
          >
            <SquareIcon aria-hidden /> {end.isPending ? "Ending…" : "End session"}
          </Button>
        )}
      </div>

      <div className="flex-1 bg-black">
        {mounted ? (
          <LiveRoom
            token={token}
            url={url}
            role={role}
            sessionTitle={session.title}
            onLeave={() =>
              navigate({ to: "/sessions/$sessionId", params: { sessionId } })
            }
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-white/70">
            Initialising client…
          </div>
        )}
      </div>
    </div>
  )
}
