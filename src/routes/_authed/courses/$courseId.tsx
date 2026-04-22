import { createFileRoute, Link } from "@tanstack/react-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { Badge } from "#/components/ui/badge"
import { Button } from "#/components/ui/button"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "#/components/ui/card"
import { Input } from "#/components/ui/input"
import { Textarea } from "#/components/ui/textarea"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "#/components/ui/form"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "#/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "#/components/ui/table"
import { useTRPC } from "#/lib/trpc"

export const Route = createFileRoute("/_authed/courses/$courseId")({
  component: CoursePage,
})

const sessionSchema = z.object({
  title: z.string().trim().min(1, "Required").max(200),
  description: z.string().trim().max(10_000).optional(),
  scheduledStart: z.string().min(1, "Required"),
  scheduledEnd: z.string().min(1, "Required"),
})
type SessionValues = z.infer<typeof sessionSchema>

function CoursePage() {
  const { courseId } = Route.useParams()
  const trpc = useTRPC()
  const courseQuery = useQuery(trpc.course.get.queryOptions({ courseId }))
  const sessionsQuery = useQuery(
    trpc.session.listByCourse.queryOptions({ courseId }),
  )

  if (courseQuery.isLoading) {
    return <div className="text-sm text-muted-foreground">Loading…</div>
  }
  if (courseQuery.error) {
    return (
      <div className="rounded-md border border-destructive/40 p-4 text-sm text-destructive">
        {courseQuery.error.message}
      </div>
    )
  }
  const data = courseQuery.data
  if (!data) return null
  const { course, relation } = data
  const isOwner = relation === "admin" || relation === "co_host"

  return (
    <div className="space-y-8">
      <div>
        <Link
          to="/dashboard"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← Back to dashboard
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-semibold tracking-tight">
            {course.title}
          </h1>
          <Badge variant="outline" className="uppercase tracking-wide">
            {relation === "admin"
              ? "Owner (admin)"
              : relation === "co_host"
              ? "Co-host"
              : "Enrolled"}
          </Badge>
        </div>
        <p className="mt-2 whitespace-pre-wrap text-muted-foreground">
          {course.description || "No description yet."}
        </p>

        {isOwner && (
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link
                to="/courses/$courseId/students"
                params={{ courseId }}
              >
                Manage students
              </Link>
            </Button>
            {relation === "admin" && (
              <Button asChild variant="outline">
                <Link
                  to="/courses/$courseId/settings"
                  params={{ courseId }}
                >
                  Course settings
                </Link>
              </Button>
            )}
          </div>
        )}
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Sessions</h2>
          {isOwner && <NewSessionDialog courseId={courseId} />}
        </div>

        {sessionsQuery.isLoading ? (
          <div className="text-sm text-muted-foreground">Loading…</div>
        ) : (sessionsQuery.data ?? []).length === 0 ? (
          <Card className="border-dashed">
            <CardHeader>
              <CardTitle>No sessions yet</CardTitle>
              <CardDescription>
                {isOwner
                  ? "Schedule the first session to kick off this course."
                  : "The teacher hasn't scheduled any sessions yet."}
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Start</TableHead>
                <TableHead>End</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Open</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sessionsQuery.data!.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-medium">{s.title}</TableCell>
                  <TableCell>
                    {s.scheduledStart.toLocaleString()}
                  </TableCell>
                  <TableCell>{s.scheduledEnd.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className="uppercase tracking-wide"
                    >
                      {s.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button asChild size="sm" variant="outline">
                      <Link
                        to="/sessions/$sessionId"
                        params={{ sessionId: s.id }}
                      >
                        View
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>
    </div>
  )
}

function NewSessionDialog({ courseId }: { courseId: string }) {
  const trpc = useTRPC()
  const qc = useQueryClient()
  const form = useForm<SessionValues>({
    resolver: zodResolver(sessionSchema),
    defaultValues: {
      title: "",
      description: "",
      scheduledStart: "",
      scheduledEnd: "",
    },
  })

  const create = useMutation(
    trpc.session.create.mutationOptions({
      onSuccess: async () => {
        toast.success("Session scheduled")
        form.reset()
        await qc.invalidateQueries({
          queryKey: trpc.session.listByCourse.queryKey({ courseId }),
        })
      },
      onError: (err) => toast.error(err.message),
    }),
  )

  function onSubmit(values: SessionValues) {
    create.mutate({
      courseId,
      title: values.title,
      description: values.description ?? "",
      scheduledStart: new Date(values.scheduledStart),
      scheduledEnd: new Date(values.scheduledEnd),
    })
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Schedule session</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New session</DialogTitle>
          <DialogDescription>
            Pick a start and end time. You can adjust later.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            id="new-session-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4"
          >
            <FormField
              name="title"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Kickoff lecture" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="description"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea rows={4} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                name="scheduledStart"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start</FormLabel>
                    <FormControl>
                      <Input type="datetime-local" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="scheduledEnd"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>End</FormLabel>
                    <FormControl>
                      <Input type="datetime-local" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </form>
        </Form>
        <DialogFooter>
          <Button
            type="submit"
            form="new-session-form"
            disabled={create.isPending}
          >
            {create.isPending ? "Creating…" : "Create session"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
