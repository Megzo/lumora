import {
  AzureBlobUpload,
  EgressStatus,
  EncodedFileOutput,
  EncodedFileType,
} from "livekit-server-sdk"

import { getEgressClient } from "./client"

export function isAzureEgressConfigured(): boolean {
  return Boolean(
    process.env.LIVEKIT_EGRESS_AZURE_ACCOUNT_NAME &&
      process.env.LIVEKIT_EGRESS_AZURE_ACCOUNT_KEY &&
      process.env.LIVEKIT_EGRESS_AZURE_CONTAINER_NAME,
  )
}

function buildAzureOutput(roomName: string): EncodedFileOutput {
  const accountName = process.env.LIVEKIT_EGRESS_AZURE_ACCOUNT_NAME!
  const accountKey = process.env.LIVEKIT_EGRESS_AZURE_ACCOUNT_KEY!
  const containerName = process.env.LIVEKIT_EGRESS_AZURE_CONTAINER_NAME!
  return new EncodedFileOutput({
    fileType: EncodedFileType.MP4,
    filepath: `lumora/${roomName}-{time}.mp4`,
    output: {
      case: "azure",
      value: new AzureBlobUpload({
        accountName,
        accountKey,
        containerName,
      }),
    },
  })
}

export async function startRoomRecording(roomName: string): Promise<string> {
  const client = getEgressClient()
  const info = await client.startRoomCompositeEgress(
    roomName,
    { file: buildAzureOutput(roomName) },
    { layout: "grid" },
  )
  return info.egressId
}

export type EgressPollOptions = {
  timeoutMs?: number
  pollIntervalMs?: number
}

export async function stopRecordingAndWait(
  egressId: string,
  opts: EgressPollOptions = {},
): Promise<string | null> {
  const client = getEgressClient()
  try {
    await client.stopEgress(egressId)
  } catch (err) {
    // Already ended or unknown — we'll still try to read state.
    if (process.env.NODE_ENV !== "production") {
      console.error("[egress] stop error (continuing to poll):", err)
    }
  }

  const timeoutMs = opts.timeoutMs ?? 3 * 60 * 1000
  const pollIntervalMs = opts.pollIntervalMs ?? 2000
  const deadline = Date.now() + timeoutMs

  while (Date.now() < deadline) {
    try {
      const list = await client.listEgress({ egressId })
      const info = list[0]
      if (info) {
        if (info.status === EgressStatus.EGRESS_COMPLETE) {
          const file = info.fileResults?.[0]
          return file?.location ?? null
        }
        if (
          info.status === EgressStatus.EGRESS_FAILED ||
          info.status === EgressStatus.EGRESS_ABORTED ||
          info.status === EgressStatus.EGRESS_LIMIT_REACHED
        ) {
          return null
        }
      }
    } catch (err) {
      if (process.env.NODE_ENV !== "production") {
        console.error("[egress] poll error (retrying):", err)
      }
    }
    await new Promise((r) => setTimeout(r, pollIntervalMs))
  }
  return null
}
