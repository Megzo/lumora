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
import { Input } from "#/components/ui/input"
import {
  Form,
  FormControl,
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
  "/_authed/courses/$courseId/settings",
)({
  component: SettingsPage,
})

const schema = z.object({
  email: z.string().trim().email("Enter a valid email"),
})
type Values = z.infer<typeof schema>

function SettingsPage() {
  const { courseId } = Route.useParams()
  const trpc = useTRPC()
  const qc = useQueryClient()
  const owners = useQuery(trpc.course.listOwners.queryOptions({ courseId }))
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  })

  const add = useMutation(
    trpc.course.addCoHost.mutationOptions({
      onSuccess: async () => {
        toast.success("Co-host added")
        form.reset()
        await qc.invalidateQueries({
          queryKey: trpc.course.listOwners.queryKey({ courseId }),
        })
      },
      onError: (err) => toast.error(err.message),
    }),
  )

  function onSubmit(values: Values) {
    add.mutate({ courseId, email: values.email })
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
          Course settings
        </h1>
        <p className="mt-1 text-muted-foreground">
          Only course admins can add or remove co-hosts.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add co-host</CardTitle>
          <CardDescription>
            Adds a registered user as a co-host. Co-hosts can schedule sessions
            and invite students but cannot add or remove other owners.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="flex flex-wrap gap-3"
            >
              <FormField
                name="email"
                control={form.control}
                render={({ field }) => (
                  <FormItem className="flex-1 min-w-60">
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="cohost@example.com"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex items-end">
                <Button type="submit" disabled={add.isPending}>
                  {add.isPending ? "Adding…" : "Add co-host"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      <section>
        <h2 className="mb-4 text-xl font-semibold">Owners</h2>
        {owners.isLoading ? (
          <div className="text-sm text-muted-foreground">Loading…</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {owners.data!.map((o) => (
                <TableRow key={o.userId}>
                  <TableCell className="font-medium">{o.email}</TableCell>
                  <TableCell>{o.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="uppercase tracking-wide">
                      {o.role === "admin" ? "Admin" : "Co-host"}
                    </Badge>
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
