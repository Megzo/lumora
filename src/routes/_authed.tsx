import {
  Outlet,
  createFileRoute,
  redirect,
} from "@tanstack/react-router"

import { TopBar } from "#/components/layout/TopBar"
import { getCurrentUserFn } from "#/server/auth/actions"

export const Route = createFileRoute("/_authed")({
  beforeLoad: async ({ location }) => {
    const user = await getCurrentUserFn()
    if (!user) {
      throw redirect({
        to: "/login",
        search: { redirect_url: location.pathname },
      })
    }
    return { user }
  },
  component: AuthedLayout,
})

function AuthedLayout() {
  const { user } = Route.useRouteContext()
  return (
    <div className="min-h-screen bg-background text-foreground">
      <TopBar user={user} />
      <main className="mx-auto max-w-6xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  )
}
