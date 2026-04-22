import {
  createStartHandler,
  defaultStreamHandler,
  type RequestHandler,
} from "@tanstack/react-start/server"
import type { Register } from "@tanstack/react-router"
import { fetchRequestHandler } from "@trpc/server/adapters/fetch"

import { createContext } from "#/server/trpc/context"
import { appRouter } from "#/server/trpc/router"

const startFetch = createStartHandler(defaultStreamHandler) as RequestHandler<Register>

const TRPC_ENDPOINT = "/api/trpc"

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname.startsWith(`${TRPC_ENDPOINT}/`)) {
      return fetchRequestHandler({
        endpoint: TRPC_ENDPOINT,
        req: request,
        router: appRouter,
        createContext: ({ req }) => createContext(req),
        onError({ error, path }) {
          if (process.env.NODE_ENV !== "production") {
            console.error(`[trpc] ${path ?? "(no-path)"}:`, error)
          }
        },
      })
    }
    return startFetch(request)
  },
}
