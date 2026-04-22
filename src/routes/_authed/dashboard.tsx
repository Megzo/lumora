import { createFileRoute, Link } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import { PlusIcon } from "lucide-react"

import { Badge } from "#/components/ui/badge"
import { Button } from "#/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "#/components/ui/card"
import { useTRPC } from "#/lib/trpc"

export const Route = createFileRoute("/_authed/dashboard")({
  component: DashboardPage,
})

function DashboardPage() {
  const { user } = Route.useRouteContext()
  const trpc = useTRPC()
  const coursesQuery = useQuery(trpc.course.listMine.queryOptions())

  const canCreate = user.role === "creator" || user.role === "admin"

  const courses = coursesQuery.data ?? []

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">
            Welcome, {user.name}
          </h1>
          <p className="mt-1 text-muted-foreground">
            {canCreate
              ? "These are the courses you own or co-host."
              : "Courses you are enrolled in."}
          </p>
        </div>
        {canCreate && (
          <Button asChild>
            <Link to="/courses/new">
              <PlusIcon aria-hidden /> New course
            </Link>
          </Button>
        )}
      </div>

      {coursesQuery.isLoading ? (
        <div className="text-sm text-muted-foreground">Loading…</div>
      ) : courses.length === 0 ? (
        <EmptyState canCreate={canCreate} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((c) => (
            <Link
              key={c.id}
              to="/courses/$courseId"
              params={{ courseId: c.id }}
              className="group block"
            >
              <Card className="h-full transition group-hover:border-foreground/40">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{c.title}</CardTitle>
                    <Badge
                      variant="outline"
                      className="uppercase tracking-wide"
                    >
                      {c.relation}
                    </Badge>
                  </div>
                  <CardDescription className="line-clamp-3">
                    {c.description || "No description yet."}
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground">
                  Created {c.createdAt.toLocaleDateString()}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

function EmptyState({ canCreate }: { canCreate: boolean }) {
  return (
    <Card className="border-dashed">
      <CardHeader>
        <CardTitle>No courses yet</CardTitle>
        <CardDescription>
          {canCreate
            ? "Create your first course to start scheduling live sessions."
            : "You have no active enrollments. Once a teacher invites you, the course appears here."}
        </CardDescription>
      </CardHeader>
      {canCreate && (
        <CardContent>
          <Button asChild>
            <Link to="/courses/new">
              <PlusIcon aria-hidden /> New course
            </Link>
          </Button>
        </CardContent>
      )}
    </Card>
  )
}
