import { Link } from "@tanstack/react-router"

import { FEATURES, PRODUCT, STEPS } from "./content"

/**
 * Variant 4 — Terminal / Docs-as-Homepage.
 * Mono, `$ ` prompts, ASCII diagrams, keyboard-driven vibe, light-on-dark.
 */
export function Variant4() {
  return (
    <div className="min-h-screen bg-[#0E1113] text-[#E6EDF3] [font-family:ui-monospace,Menlo,monospace]">
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#0E1113]/80 px-6 py-2 text-xs backdrop-blur">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-[#FF5F57]" />
          <span className="h-3 w-3 rounded-full bg-[#FEBC2E]" />
          <span className="h-3 w-3 rounded-full bg-[#28C840]" />
          <span className="ml-3 text-white/50">
            ~/lumora — bun run dev — 80×42
          </span>
        </div>
        <div className="hidden items-center gap-4 text-white/60 sm:flex">
          <a href="#features" className="hover:text-white">
            :features
          </a>
          <a href="#how" className="hover:text-white">
            :how
          </a>
          <Link to={PRODUCT.secondaryCta.to} className="hover:text-white">
            :login
          </Link>
          <Link
            to={PRODUCT.primaryCta.to}
            className="rounded border border-[#39D353] px-3 py-1 text-[#39D353] transition hover:bg-[#39D353]/10"
          >
            :register ↵
          </Link>
        </div>
      </div>

      <main className="mx-auto max-w-5xl px-6 py-12">
        {/* HERO */}
        <section className="space-y-6">
          <div className="text-xs text-white/40">
            # tagline.md — last modified 2m ago
          </div>
          <h1 className="text-[clamp(2rem,6vw,5rem)] font-semibold leading-[1.05] tracking-tight">
            <span className="text-[#39D353]">$</span>{" "}
            <TypingLine text={PRODUCT.tagline} />
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-white/70">
            <span className="text-white/40"># </span>
            {PRODUCT.sub}
          </p>
          <div className="flex flex-wrap gap-3 text-sm">
            <Link
              to={PRODUCT.primaryCta.to}
              className="inline-flex items-center gap-2 rounded border border-[#39D353] px-4 py-2 font-medium text-[#39D353] transition hover:bg-[#39D353]/10"
            >
              <span className="text-xs text-[#39D353]/80">[enter]</span>
              {PRODUCT.primaryCta.label}
            </Link>
            <Link
              to={PRODUCT.secondaryCta.to}
              className="inline-flex items-center gap-2 rounded border border-white/20 px-4 py-2 text-white/80 transition hover:bg-white/5"
            >
              <span className="text-xs text-white/40">[l]</span>
              {PRODUCT.secondaryCta.label}
            </Link>
          </div>

          {/* Keyboard hint */}
          <div className="mt-2 text-[11px] text-white/40">
            <kbd className="mx-0.5 rounded border border-white/20 px-1">
              ↑↓
            </kbd>{" "}
            navigate
            <kbd className="mx-0.5 ml-2 rounded border border-white/20 px-1">
              ↵
            </kbd>{" "}
            select
            <kbd className="mx-0.5 ml-2 rounded border border-white/20 px-1">
              ?
            </kbd>{" "}
            help
          </div>
        </section>

        {/* ASCII diagram / how it works */}
        <section id="how" className="mt-20">
          <h2 className="text-sm uppercase tracking-widest text-white/50">
            &gt; how it works
          </h2>
          <div className="mt-6 overflow-x-auto rounded-lg border border-white/10 bg-black/40 p-6">
            <pre className="min-w-max whitespace-pre text-[12px] leading-[1.5] text-white/80">
{String.raw`   ┌─────────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
   │  create     │ ──▶ │   invite     │ ──▶ │   schedule   │ ──▶ │     live     │
   │  course     │     │   by email   │     │   a session  │     │   + record   │
   └─────────────┘     └──────────────┘     └──────────────┘     └──────────────┘
         │                    │                     │                      │
         ▼                    ▼                     ▼                      ▼
     you are         pending → active           appears on            recording URL
      admin          on registration          student dashboard         in minutes`}
            </pre>
          </div>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li
                key={s.title}
                className="rounded-md border border-white/10 bg-white/[0.02] p-4 text-sm"
              >
                <div className="text-xs text-[#39D353]">
                  [{String(i + 1).padStart(2, "0")}]
                </div>
                <div className="mt-1 font-semibold">{s.title}</div>
                <div className="mt-1 text-white/60">{s.body}</div>
              </li>
            ))}
          </ol>
        </section>

        {/* FEATURES */}
        <section id="features" className="mt-20">
          <h2 className="text-sm uppercase tracking-widest text-white/50">
            &gt; features
          </h2>
          <div className="mt-6 overflow-x-auto rounded-lg border border-white/10 bg-black/40 p-6">
            <pre className="whitespace-pre text-[12px] leading-6 text-white/90">
{`# ls -la ./lumora/features
`}
              {FEATURES.map((f, i) => (
                <span key={f.title}>
                  <span className="text-[#7EE787]">
                    {"drwxr-xr-x  lumora  lumora  "}
                  </span>
                  <span className="text-white">
                    {f.title.toLowerCase().replace(/\s+/g, "_").padEnd(28)}
                  </span>
                  <span className="text-white/50">
                    # {f.body.length > 68 ? f.body.slice(0, 65) + "..." : f.body}
                  </span>
                  {i < FEATURES.length - 1 ? "\n" : ""}
                </span>
              ))}
            </pre>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {FEATURES.map((f, i) => (
              <div
                key={f.title}
                className="rounded-md border border-white/10 bg-white/[0.02] p-4"
              >
                <div className="flex items-center gap-2 text-xs text-white/50">
                  <span className="text-[#79C0FF]">feat/{String(i + 1).padStart(3, "0")}</span>
                  <span className="h-1 w-1 rounded-full bg-white/30" />
                  <span className="text-[#F2CC60]">ready</span>
                </div>
                <h3 className="mt-2 text-base font-semibold">{f.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-white/70">
                  {f.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* FOOTER CTA */}
        <section className="mt-20 rounded-lg border border-[#39D353]/30 bg-[#39D353]/5 p-8">
          <pre className="text-[12px] text-[#39D353]">
{`# quickstart
git clone <your-repo> .
bun install && bun run db:migrate && bun run db:seed
bun run dev  # → http://localhost:3010`}
          </pre>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to={PRODUCT.primaryCta.to}
              className="inline-flex items-center gap-2 rounded border border-[#39D353] px-4 py-2 text-sm font-medium text-[#39D353] transition hover:bg-[#39D353]/10"
            >
              <span className="text-xs">[enter]</span>
              {PRODUCT.primaryCta.label}
            </Link>
            <span className="text-xs text-white/50">
              or <code className="rounded bg-white/5 px-1">creator@example.com / demo1234</code> to sign in
            </span>
          </div>
        </section>
      </main>

      <footer className="mt-16 border-t border-white/10 py-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 text-xs text-white/40">
          <div>
            <span className="text-[#39D353]">$</span> {PRODUCT.name}{" "}
            --version={new Date().getFullYear()}
          </div>
          <div>variant/04 — terminal.docs</div>
        </div>
      </footer>
    </div>
  )
}

function TypingLine({ text }: { text: string }) {
  return (
    <span className="relative">
      {text}
      <span
        aria-hidden
        className="inline-block w-[0.55em] animate-pulse bg-[#39D353] align-[-0.1em]"
        style={{ height: "0.9em", marginLeft: 4 }}
      />
    </span>
  )
}
