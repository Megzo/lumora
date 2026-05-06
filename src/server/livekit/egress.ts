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

function buildAzureOutput(filepath: string): EncodedFileOutput {
  const accountName = process.env.LIVEKIT_EGRESS_AZURE_ACCOUNT_NAME!
  const accountKey = process.env.LIVEKIT_EGRESS_AZURE_ACCOUNT_KEY!
  const containerName = process.env.LIVEKIT_EGRESS_AZURE_CONTAINER_NAME!
  return new EncodedFileOutput({
    fileType: EncodedFileType.MP4,
    filepath,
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

export async function startRoomRecording(args: {
  roomName: string
  filepath: string
}): Promise<{ egressId: string }> {
  const client = getEgressClient()
  const info = await client.startRoomCompositeEgress(
    args.roomName,
    { file: buildAzureOutput(args.filepath) },
    { layout: "grid" },
  )
  return { egressId: info.egressId }
}

export async function stopEgress(egressId: string): Promise<void> {
  const client = getEgressClient()
  try {
    await client.stopEgress(egressId)
  } catch (err) {
    // "already stopped" / unknown id — surface as debug; the caller will still
    // poll for the final state.
    console.warn("[egress] stop returned an error (continuing):", err)
  }
}

export type EgressPollOptions = {
  timeoutMs?: number
  pollIntervalMs?: number
}

export type EgressResult =
  | { ok: true; url: string }
  | { ok: false; reason: EgressFailureReason }

export type EgressFailureReason =
  | "failed"
  | "aborted"
  | "limit_reached"
  | "timeout"
  | "no_file"

export async function waitForEgressResult(
  egressId: string,
  opts: EgressPollOptions = {},
): Promise<EgressResult> {
  const client = getEgressClient()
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
          if (file?.location) return { ok: true, url: file.location }
          console.error("[egress] complete with no file result", { egressId })
          return { ok: false, reason: "no_file" }
        }
        if (info.status === EgressStatus.EGRESS_FAILED) {
          console.error("[egress] failed", {
            egressId,
            error: info.error,
          })
          return { ok: false, reason: "failed" }
        }
        if (info.status === EgressStatus.EGRESS_ABORTED) {
          console.error("[egress] aborted", {
            egressId,
            error: info.error,
          })
          return { ok: false, reason: "aborted" }
        }
        if (info.status === EgressStatus.EGRESS_LIMIT_REACHED) {
          console.error("[egress] limit reached", {
            egressId,
            error: info.error,
          })
          return { ok: false, reason: "limit_reached" }
        }
      }
    } catch (err) {
      console.warn("[egress] poll error (retrying):", err)
    }
    await new Promise((r) => setTimeout(r, pollIntervalMs))
  }
  console.error("[egress] timed out waiting for completion", { egressId })
  return { ok: false, reason: "timeout" }
}
