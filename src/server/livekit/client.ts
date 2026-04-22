import { EgressClient, RoomServiceClient } from "livekit-server-sdk"

function requireEnv(name: string): string {
  const v = process.env[name]
  if (!v) throw new Error(`${name} is not set`)
  return v
}

function toHttpUrl(wsUrl: string): string {
  return wsUrl.replace(/^wss:\/\//, "https://").replace(/^ws:\/\//, "http://")
}

export function getLivekitUrl(): string {
  return requireEnv("LIVEKIT_URL")
}

export function isLivekitConfigured(): boolean {
  return Boolean(
    process.env.LIVEKIT_URL &&
      process.env.LIVEKIT_API_KEY &&
      process.env.LIVEKIT_API_SECRET,
  )
}

let _roomService: RoomServiceClient | null = null
export function getRoomService(): RoomServiceClient {
  if (_roomService) return _roomService
  const url = toHttpUrl(getLivekitUrl())
  _roomService = new RoomServiceClient(
    url,
    requireEnv("LIVEKIT_API_KEY"),
    requireEnv("LIVEKIT_API_SECRET"),
  )
  return _roomService
}

let _egress: EgressClient | null = null
export function getEgressClient(): EgressClient {
  if (_egress) return _egress
  const url = toHttpUrl(getLivekitUrl())
  _egress = new EgressClient(
    url,
    requireEnv("LIVEKIT_API_KEY"),
    requireEnv("LIVEKIT_API_SECRET"),
  )
  return _egress
}
