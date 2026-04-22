import { createFileRoute } from "@tanstack/react-router"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#/components/ui/card"

export const Route = createFileRoute("/_authed/dashboard")({
  component: DashboardPage,
})

function DashboardPage() {
  const { user } = Route.useRouteContext()

  const roleCopy =
    user.role === "creator"
      ? "You are signed in as a creator. From here you'll manage the courses and live sessions you teach."
      : user.role === "admin"
      ? "You are signed in as an administrator. You have access to every course and workspace control."
      : "You are signed in as a student. Your enrolled courses will appear here."

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">
          Welcome, {user.name}
        </h1>
        <p className="mt-1 text-muted-foreground">{roleCopy}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Courses</CardTitle>
          <CardDescription>
            Courses, sessions and invites arrive in step 6. For now this dashboard just confirms the auth and routing stack is wired end-to-end.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-muted-foreground">Email</dt>
              <dd className="font-medium">{user.email}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Role</dt>
              <dd className="font-medium capitalize">{user.role}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">User id</dt>
              <dd className="font-mono text-xs">{user.id}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </div>
  )
}
