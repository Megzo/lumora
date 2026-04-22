import { Link } from "@tanstack/react-router"

import { FEATURES, PRODUCT, STEPS } from "./content"

/**
 * Variant 1 — Minimal Editorial.
 * Swiss grid, oversized display serif + clean sans body, monochrome with a
 * single accent, thin rules, generous whitespace.
 */
export function Variant1() {
  return (
    <div className="min-h-screen bg-white text-neutral-900 [font-family:ui-sans-serif,system-ui,sans-serif]">
      <header className="border-b border-neutral-200">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-8 py-6">
          <div className="font-serif text-xl tracking-tight">
            {PRODUCT.name}
          </div>
          <nav className="flex items-center gap-6 text-sm">
            <a href="#features" className="text-neutral-500 hover:text-neutral-900">
              Features
            </a>
            <a href="#how" className="text-neutral-500 hover:text-neutral-900">
              How it works
            </a>
            <Link
              to={PRODUCT.secondaryCta.to}
              className="text-neutral-500 hover:text-neutral-900"
            >
              {PRODUCT.secondaryCta.label}
            </Link>
            <Link
              to={PRODUCT.primaryCta.to}
              className="inline-flex h-9 items-center rounded-full bg-neutral-900 px-4 text-sm font-medium text-white transition hover:bg-neutral-700"
            >
              {PRODUCT.primaryCta.label}
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-8">
        {/* HERO */}
        <section className="grid grid-cols-12 gap-8 py-24 sm:py-32">
          <div className="col-span-12 lg:col-span-8">
            <div className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
              <span className="mr-2 inline-block h-1.5 w-1.5 translate-y-[-1px] rounded-full bg-amber-500" />
              Issue 001 · Live learning, recorded forever
            </div>
            <h1 className="mt-6 font-serif text-[clamp(3rem,8vw,6.5rem)] font-light leading-[0.95] tracking-[-0.02em]">
              Teach live.
              <br />
              <span className="italic text-neutral-500">Replay forever.</span>
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-neutral-600">
              {PRODUCT.sub}
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link
                to={PRODUCT.primaryCta.to}
                className="inline-flex h-11 items-center rounded-full bg-neutral-900 px-6 text-sm font-medium text-white transition hover:bg-neutral-700"
              >
                {PRODUCT.primaryCta.label}
              </Link>
              <Link
                to={PRODUCT.secondaryCta.to}
                className="inline-flex h-11 items-center gap-1 text-sm font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-[6px] transition hover:decoration-neutral-900"
              >
                {PRODUCT.secondaryCta.label} <span aria-hidden>→</span>
              </Link>
            </div>
          </div>
          <aside className="col-span-12 lg:col-span-4 lg:self-end">
            <dl className="grid grid-cols-2 gap-y-6 border-t border-neutral-200 pt-6 text-sm">
              <div>
                <dt className="text-neutral-500">Live sessions</dt>
                <dd className="mt-1 font-serif text-2xl">HD · LiveKit</dd>
              </div>
              <div>
                <dt className="text-neutral-500">Recording</dt>
                <dd className="mt-1 font-serif text-2xl">Automatic</dd>
              </div>
              <div>
                <dt className="text-neutral-500">Enrollment</dt>
                <dd className="mt-1 font-serif text-2xl">Email invite</dd>
              </div>
              <div>
                <dt className="text-neutral-500">Setup</dt>
                <dd className="mt-1 font-serif text-2xl">Under 5 min</dd>
              </div>
            </dl>
          </aside>
        </section>

        {/* FEATURES */}
        <section id="features" className="border-t border-neutral-200 py-20">
          <div className="grid grid-cols-12 gap-8">
            <div className="col-span-12 lg:col-span-4">
              <div className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
                02 — What's in the box
              </div>
              <h2 className="mt-4 font-serif text-4xl font-light tracking-tight">
                Everything a classroom needs. Nothing it doesn't.
              </h2>
            </div>
            <ul className="col-span-12 grid gap-px border-neutral-200 bg-neutral-200 lg:col-span-8 lg:grid-cols-2">
              {FEATURES.map((f, i) => (
                <li
                  key={f.title}
                  className="bg-white p-8"
                >
                  <div className="text-xs font-medium uppercase tracking-[0.2em] text-amber-600">
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <h3 className="mt-3 font-serif text-2xl font-light">
                    {f.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-neutral-600">
                    {f.body}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how" className="border-t border-neutral-200 py-20">
          <div className="grid grid-cols-12 gap-8">
            <div className="col-span-12 lg:col-span-4">
              <div className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
                03 — Workflow
              </div>
              <h2 className="mt-4 font-serif text-4xl font-light tracking-tight">
                From blank page to a full course, in four steps.
              </h2>
            </div>
            <ol className="col-span-12 space-y-10 lg:col-span-8">
              {STEPS.map((s, i) => (
                <li key={s.title} className="grid grid-cols-[auto_1fr] items-baseline gap-6 border-b border-neutral-200 pb-8 last:border-b-0">
                  <div className="font-serif text-5xl font-light text-neutral-300">
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <div>
                    <h3 className="font-serif text-2xl font-light">
                      {s.title}
                    </h3>
                    <p className="mt-2 text-neutral-600">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* FOOTER CTA */}
        <section className="border-t border-neutral-200 py-24 text-center">
          <h2 className="font-serif text-[clamp(2.5rem,6vw,5rem)] font-light italic leading-tight">
            Start teaching today.
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-neutral-600">
            Create your first course in under five minutes. No credit card.
          </p>
          <div className="mt-10">
            <Link
              to={PRODUCT.primaryCta.to}
              className="inline-flex h-12 items-center rounded-full bg-neutral-900 px-8 text-sm font-medium text-white transition hover:bg-neutral-700"
            >
              {PRODUCT.primaryCta.label}
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-neutral-200 py-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-8 text-sm text-neutral-500">
          <div>
            <span className="font-serif text-base text-neutral-900">
              {PRODUCT.name}
            </span>{" "}
            · © {new Date().getFullYear()}
          </div>
          <div className="font-mono text-[11px] uppercase tracking-widest">
            Variant 01 / Minimal Editorial
          </div>
        </div>
      </footer>
    </div>
  )
}
