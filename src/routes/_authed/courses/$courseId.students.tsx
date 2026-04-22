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
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "#/components/ui/card"
import { Textarea } from "#/components/ui/textarea"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "#/components/ui/form"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "#/components/ui/table"
import { useTRPC } from "#/lib/trpc"

export const Route = createFileRoute(
  "/_authed/courses/$courseId/students",
)({
  component: StudentsPage,
})

const inviteSchema = z.object({
  emails: z
    .string()
    .trim()
    .min(1, "Enter at least one email")
    .refine((v) => v.length <= 10_000, "Too many characters"),
})
type InviteValues = z.infer<typeof inviteSchema>

function parseEmails(raw: string): string[] {
  return raw
    .split(/[\s,;]+/g)
    .map((s) => s.trim())
    .filter(Boolean)
}

function StudentsPage() {
  const { courseId } = Route.useParams()
  const trpc = useTRPC()
  const qc = useQueryClient()
  const enrollments = useQuery(
    trpc.enrollment.listForCourse.queryOptions({ courseId }),
  )

  const form = useForm<InviteValues>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { emails: "" },
  })

  const invite = useMutation(
    trpc.enrollment.inviteStudents.mutationOptions({
      onSuccess: async ({ results, emailed }) => {
        const active = results.filter((r) => r.status === "active").length
        const pending = results.filter((r) => r.status === "pending").length
        const dup = results.filter((r) => r.status === "already_enrolled").length
        toast.success(
          `Invited: ${active} active · ${pending} pending${
            emailed ? ` (${emailed} emailed)` : ""
          }${dup ? ` · ${dup} already on the list` : ""}`,
        )
        form.reset()
        await qc.invalidateQueries({
          queryKey: trpc.enrollment.listForCourse.queryKey({ courseId }),
        })
      },
      onError: (err) => toast.error(err.message),
    }),
  )

  const remove = useMutation(
    trpc.enrollment.removeInvite.mutationOptions({
      onSuccess: async () => {
        toast.success("Invite removed")
        await qc.invalidateQueries({
          queryKey: trpc.enrollment.listForCourse.queryKey({ courseId }),
        })
      },
      onError: (err) => toast.error(err.message),
    }),
  )

  function onSubmit(values: InviteValues) {
    const emails = parseEmails(values.emails)
    if (emails.length === 0) {
      form.setError("emails", { message: "Enter at least one email" })
      return
    }
    invite.mutate({ courseId, emails })
  }

  return (
    <div className="space-y-8">
      <div>
        <Link
          to="/courses/$courseId"
          params={{ courseId }}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← Back to course
        </Link>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">
          Students
        </h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Invite by email</CardTitle>
          <CardDescription>
            Registered users become active immediately. Unknown emails land in
            the pending list — they activate when the recipient signs up with
            that address. (Resend email delivery wires up in step 10.)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4"
            >
              <FormField
                name="emails"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Emails</FormLabel>
                    <FormControl>
                      <Textarea
                        rows={4}
                        placeholder={
                          "student@example.com\nada@example.com, grace@example.com"
                        }
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Comma, semicolon or newline separated.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={invite.isPending}>
                {invite.isPending ? "Sending…" : "Invite"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <section>
        <h2 className="mb-4 text-xl font-semibold">Enrolled & invited</h2>
        {enrollments.isLoading ? (
          <div className="text-sm text-muted-foreground">Loading…</div>
        ) : (enrollments.data ?? []).length === 0 ? (
          <div className="text-sm text-muted-foreground">
            No students invited yet.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Invited</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {enrollments.data!.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="font-medium">
                    {e.invitedEmail}
                  </TableCell>
                  <TableCell>
                    {e.userName ?? (
                      <span className="text-muted-foreground">
                        (not registered)
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        e.status === "active" ? "default" : "outline"
                      }
                      className="uppercase tracking-wide"
                    >
                      {e.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{e.createdAt.toLocaleString()}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        remove.mutate({ courseId, enrollmentId: e.id })
                      }
                      disabled={remove.isPending}
                    >
                      Remove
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
