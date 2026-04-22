import { createFileRoute, Link, useNavigate } from "@tanstack/react-router"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { Button } from "#/components/ui/button"
import { Input } from "#/components/ui/input"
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
import { useTRPC } from "#/lib/trpc"

const schema = z.object({
  title: z.string().trim().min(1, "Required").max(200),
  description: z.string().trim().max(10_000).optional(),
})
type Values = z.infer<typeof schema>

export const Route = createFileRoute("/_authed/courses/new")({
  component: NewCoursePage,
})

function NewCoursePage() {
  const navigate = useNavigate()
  const trpc = useTRPC()
  const qc = useQueryClient()

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", description: "" },
  })

  const create = useMutation(
    trpc.course.create.mutationOptions({
      onSuccess: async ({ id }) => {
        toast.success("Course created")
        await qc.invalidateQueries({
          queryKey: trpc.course.listMine.queryKey(),
        })
        navigate({ to: "/courses/$courseId", params: { courseId: id } })
      },
      onError: (err) => toast.error(err.message),
    }),
  )

  function onSubmit(values: Values) {
    create.mutate({
      title: values.title,
      description: values.description ?? "",
    })
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          to="/dashboard"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← Back to dashboard
        </Link>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">
          New course
        </h1>
        <p className="mt-1 text-muted-foreground">
          You'll be the admin owner. Add co-hosts, invite students and schedule
          sessions after the course is created.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            name="title"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Title</FormLabel>
                <FormControl>
                  <Input placeholder="Intro to systems design" {...field} />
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
                  <Textarea
                    rows={6}
                    placeholder="What students will learn. Markdown is fine."
                    {...field}
                  />
                </FormControl>
                <FormDescription>Shown to prospective students.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex justify-end gap-2">
            <Button asChild variant="outline">
              <Link to="/dashboard">Cancel</Link>
            </Button>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? "Creating…" : "Create course"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  )
}
