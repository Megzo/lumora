import { AccessToken, type VideoGrant } from "livekit-server-sdk"

export type LiveKitRole = "owner" | "presenter" | "student"

export async function buildAccessToken(args: {
  userId: string
  userName: string
  roomName: string
  role: LiveKitRole
}): Promise<string> {
  const apiKey = process.env.LIVEKIT_API_KEY
  const apiSecret = process.env.LIVEKIT_API_SECRET
  if (!apiKey || !apiSecret) {
    throw new Error("LIVEKIT_API_KEY / LIVEKIT_API_SECRET not set")
  }

  const canPublish = args.role !== "student"

  const token = new AccessToken(apiKey, apiSecret, {
    identity: args.userId,
    name: args.userName,
    ttl: 60 * 60 * 2, // 2 hours
  })

  const grant: VideoGrant = {
    room: args.roomName,
    roomJoin: true,
    canPublish,
    canPublishData: true,
    canSubscribe: true,
  }
  token.addGrant(grant)

  return token.toJwt()
}
