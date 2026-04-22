import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  return (
    <div className="min-h-screen grid place-items-center bg-background text-foreground p-8">
      <div className="max-w-xl text-center space-y-4">
        <h1 className="text-4xl font-bold tracking-tight">Lumora</h1>
        <p className="text-muted-foreground">
          Online learning platform scaffold is live. Landing variants arrive in step 7.
        </p>
      </div>
    </div>
  )
}
