import { useEffect, useState } from "react"
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { CircleDotIcon, SquareIcon } from "lucide-react"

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
        await qc.invalidateQueries({
          queryKey: trpc.session.get.queryKey({ sessionId }),
        })
        navigate({ to: "/sessions/$sessionId", params: { sessionId } })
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
