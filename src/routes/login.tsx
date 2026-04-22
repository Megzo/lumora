import { createFileRoute, Link, useNavigate } from "@tanstack/react-router"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { Button } from "#/components/ui/button"
import { Input } from "#/components/ui/input"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "#/components/ui/form"
import { loginFn } from "#/server/auth/actions"

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Required"),
})
type LoginValues = z.infer<typeof loginSchema>

function parseSearch(s: Record<string, unknown>): { redirect_url?: string } {
  const r = typeof s.redirect_url === "string" ? s.redirect_url : undefined
  return { redirect_url: r }
}

export const Route = createFileRoute("/login")({
  component: LoginPage,
  validateSearch: parseSearch,
})

function LoginPage() {
  const { redirect_url } = Route.useSearch()
  const navigate = useNavigate()
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  })

  async function onSubmit(values: LoginValues) {
    try {
      await loginFn({ data: values })
      toast.success("Welcome back")
      navigate({ to: redirect_url ?? "/dashboard" })
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Sign-in failed")
    }
  }

  return (
    <div className="min-h-screen grid place-items-center bg-background px-6 py-12">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Welcome back to Lumora.
        </p>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="mt-6 space-y-4"
          >
            <FormField
              name="email"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="password"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      autoComplete="current-password"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              type="submit"
              className="w-full"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting ? "Signing in…" : "Sign in"}
            </Button>
          </form>
        </Form>

        <div className="mt-6 rounded-lg border bg-muted/30 p-3 text-xs text-muted-foreground">
          <div className="font-medium text-foreground">Demo accounts</div>
          <div className="mt-1 space-y-0.5">
            <div>
              <code>creator@example.com</code>
            </div>
            <div>
              <code>student@example.com</code>
            </div>
            <div>
              <code>admin@example.com</code>
            </div>
            <div className="mt-1">
              Password: <code>demo1234</code>
            </div>
          </div>
        </div>

        <p className="mt-6 text-sm text-muted-foreground">
          No account?{" "}
          <Link
            to="/register"
            search={{ redirect_url }}
            className="underline text-foreground"
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  )
}
