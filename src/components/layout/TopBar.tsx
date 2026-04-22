import { Link, useNavigate } from "@tanstack/react-router"
import { LogOutIcon } from "lucide-react"
import { toast } from "sonner"

import type { AuthedUser } from "#/server/auth/actions"
import { logoutFn } from "#/server/auth/actions"
import { Badge } from "#/components/ui/badge"
import { Button } from "#/components/ui/button"

export function TopBar({ user }: { user: AuthedUser }) {
  const navigate = useNavigate()

  async function onLogout() {
    try {
      await logoutFn()
      toast.success("Signed out")
      // Hard-navigate to wipe client route context.
      window.location.assign("/")
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Sign-out failed")
      navigate({ to: "/" })
    }
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-6">
        <Link
          to="/dashboard"
          className="font-semibold tracking-tight text-foreground"
        >
          Lumora
        </Link>
        <nav className="ml-4 hidden gap-4 text-sm text-muted-foreground sm:flex">
          <Link
            to="/dashboard"
            className="hover:text-foreground"
            activeProps={{ className: "text-foreground" }}
          >
            Dashboard
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <div className="text-sm text-foreground">{user.name}</div>
            <div className="text-xs text-muted-foreground">{user.email}</div>
          </div>
          <Badge variant="outline" className="uppercase tracking-wide">
            {user.role}
          </Badge>
          <Button
            variant="ghost"
            size="sm"
            onClick={onLogout}
            aria-label="Sign out"
          >
            <LogOutIcon aria-hidden /> Sign out
          </Button>
        </div>
      </div>
    </header>
  )
}
