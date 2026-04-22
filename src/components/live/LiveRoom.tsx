import "@livekit/components-styles"

import { useEffect, useMemo, useRef, useState } from "react"
import {
  LiveKitRoom,
  ParticipantTile,
  VideoConference,
  useDataChannel,
  useLocalParticipant,
  useTracks,
} from "@livekit/components-react"
import { Track } from "livekit-client"

import { Button } from "#/components/ui/button"
import { Input } from "#/components/ui/input"

export type LiveRoomProps = {
  token: string
  url: string
  role: "owner" | "presenter" | "student"
  sessionTitle: string
  onLeave?: () => void
}

export function LiveRoom({
  token,
  url,
  role,
  sessionTitle,
  onLeave,
}: LiveRoomProps) {
  return (
    <div
      className="h-[calc(100vh-3.5rem)] w-full"
      data-lk-theme="default"
    >
      <LiveKitRoom
        token={token}
        serverUrl={url}
        connect
        audio={role !== "student"}
        video={role !== "student"}
        onDisconnected={onLeave}
        className="relative h-full w-full bg-black"
      >
        {role === "student" ? (
          <StudentView title={sessionTitle} />
        ) : (
          <VideoConference />
        )}
      </LiveKitRoom>
    </div>
  )
}

type ChatMsg = {
  id: string
  from: string
  text: string
  at: number
}

function StudentView({ title }: { title: string }) {
  const activeTracks = useTracks(
    [
      { source: Track.Source.ScreenShare, withPlaceholder: false },
      { source: Track.Source.Camera, withPlaceholder: false },
    ],
    { onlySubscribed: true, updateOnlyOn: [] },
  )
  const mainTrack = activeTracks[0]

  return (
    <div className="grid h-full grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="relative flex items-center justify-center overflow-hidden bg-black">
        {mainTrack ? (
          <ParticipantTile trackRef={mainTrack} className="h-full w-full" />
        ) : (
          <div className="text-center text-white/70">
            <div className="text-xl font-medium">{title}</div>
            <div className="mt-2 text-sm text-white/50">
              Waiting for the teacher to start the stream…
            </div>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs text-white/70">
              <span className="relative inline-flex h-2 w-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-amber-400" />
                <span className="relative rounded-full bg-amber-400" />
              </span>
              Connected · no publisher yet
            </div>
          </div>
        )}
      </div>
      <ChatPanel readOnly />
    </div>
  )
}

export function ChatPanel({ readOnly = false }: { readOnly?: boolean }) {
  const [messages, setMessages] = useState<ChatMsg[]>([])
  const listRef = useRef<HTMLDivElement>(null)
  const { localParticipant } = useLocalParticipant()

  const { send } = useDataChannel("lumora-chat", (msg) => {
    if (!msg.topic || msg.topic !== "lumora-chat") return
    try {
      const text = new TextDecoder().decode(msg.payload)
      setMessages((m) => [
        ...m,
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          from: msg.from?.name || msg.from?.identity || "someone",
          text,
          at: Date.now(),
        },
      ])
    } catch {
      /* ignore */
    }
  })

  useEffect(() => {
    listRef.current?.scrollTo({
      top: listRef.current.scrollHeight,
      behavior: "smooth",
    })
  }, [messages])

  const [input, setInput] = useState("")
  const placeholder = readOnly
    ? "Students can read chat but not send"
    : "Message the class"

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = input.trim()
    if (!trimmed || readOnly) return
    // Echo our own message locally since useDataChannel doesn't receive self.
    setMessages((m) => [
      ...m,
      {
        id: `${Date.now()}-me`,
        from: localParticipant.name || "You",
        text: trimmed,
        at: Date.now(),
      },
    ])
    await send(new TextEncoder().encode(trimmed), { topic: "lumora-chat" })
    setInput("")
  }

  const heading = useMemo(
    () => (readOnly ? "Class chat · read-only" : "Class chat"),
    [readOnly],
  )

  return (
    <aside className="flex h-full flex-col border-l border-white/10 bg-neutral-950 text-white">
      <div className="border-b border-white/10 px-4 py-3 text-sm font-medium">
        {heading}
      </div>
      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
        {messages.length === 0 && (
          <div className="text-sm text-white/40">No messages yet.</div>
        )}
        {messages.map((m) => (
          <div key={m.id}>
            <div className="text-[11px] uppercase tracking-widest text-white/40">
              {m.from} · {new Date(m.at).toLocaleTimeString()}
            </div>
            <div className="mt-0.5 whitespace-pre-wrap text-sm">{m.text}</div>
          </div>
        ))}
      </div>
      <form
        onSubmit={onSubmit}
        className="flex items-center gap-2 border-t border-white/10 px-3 py-3"
      >
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={placeholder}
          disabled={readOnly}
          className="bg-white/5 text-white placeholder:text-white/40"
        />
        <Button type="submit" size="sm" disabled={readOnly || !input.trim()}>
          Send
        </Button>
      </form>
    </aside>
  )
}
