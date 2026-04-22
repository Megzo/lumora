import { Link } from "@tanstack/react-router"

import { FEATURES, PRODUCT, STEPS } from "./content"

/**
 * Variant 3 — Aurora Glass / Neon.
 * Dark mode, animated gradient mesh, frosted-glass cards, glowing CTAs.
 */
export function Variant3() {
  return (
    <div className="v3-root relative min-h-screen overflow-hidden bg-[#07091A] text-white [font-family:ui-sans-serif,system-ui,sans-serif]">
      {/* Aurora background */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="v3-blob v3-blob-a" />
        <div className="v3-blob v3-blob-b" />
        <div className="v3-blob v3-blob-c" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.15),transparent_60%)]" />
        <div className="absolute inset-0 opacity-[0.04] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] [background-size:40px_40px]" />
      </div>

      <header className="relative z-10 border-b border-white/10 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <span className="relative inline-flex h-5 w-5 items-center justify-center">
              <span className="absolute inset-0 rounded-full bg-gradient-to-br from-indigo-400 to-fuchsia-400 blur-[6px] opacity-80" />
              <span className="relative h-3 w-3 rounded-full bg-white" />
            </span>
            <span className="text-lg font-semibold tracking-tight">
              {PRODUCT.name}
            </span>
          </div>
          <nav className="hidden items-center gap-6 text-sm text-white/70 sm:flex">
            <a className="hover:text-white" href="#features">Features</a>
            <a className="hover:text-white" href="#how">How it works</a>
            <Link className="hover:text-white" to={PRODUCT.secondaryCta.to}>
              Sign in
            </Link>
          </nav>
          <Link
            to={PRODUCT.primaryCta.to}
            className="v3-cta group relative inline-flex h-9 items-center gap-1 rounded-full px-5 text-sm font-medium text-white"
          >
            <span>{PRODUCT.primaryCta.label}</span>
            <span aria-hidden className="transition group-hover:translate-x-0.5">
              →
            </span>
          </Link>
        </div>
      </header>

      <main className="relative z-10">
        {/* HERO */}
        <section className="mx-auto max-w-6xl px-6 pb-24 pt-16 sm:pt-24">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70 backdrop-blur">
            <span className="relative inline-flex h-2 w-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-fuchsia-400/80" />
              <span className="relative rounded-full bg-fuchsia-400" />
            </span>
            LiveKit-powered · recordings in minutes
          </div>
          <h1 className="mt-6 text-[clamp(3rem,9vw,7rem)] font-semibold leading-[0.95] tracking-[-0.03em]">
            <span className="bg-gradient-to-br from-white via-white to-white/70 bg-clip-text text-transparent">
              Teach live.
            </span>
            <br />
            <span className="bg-gradient-to-br from-indigo-300 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">
              Replay forever.
            </span>
          </h1>
          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-white/70">
            {PRODUCT.sub}
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              to={PRODUCT.primaryCta.to}
              className="v3-cta relative inline-flex h-12 items-center gap-2 rounded-full px-7 text-sm font-medium text-white"
            >
              {PRODUCT.primaryCta.label} <span aria-hidden>→</span>
            </Link>
            <Link
              to={PRODUCT.secondaryCta.to}
              className="inline-flex h-12 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-7 text-sm font-medium text-white/90 backdrop-blur transition hover:bg-white/10"
            >
              {PRODUCT.secondaryCta.label}
            </Link>
          </div>

          {/* Glass preview card */}
          <div className="mt-16 rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl sm:p-8">
            <div className="grid grid-cols-3 gap-6 sm:grid-cols-6">
              {[
                "Kickoff lecture",
                "Office hours",
                "Design review",
                "Midterm prep",
                "Guest Q&A",
                "Wrap-up",
              ].map((t, i) => (
                <div
                  key={t}
                  className="rounded-xl border border-white/10 bg-gradient-to-br from-white/10 to-white/[0.02] p-4 text-sm backdrop-blur"
                >
                  <div className="text-[10px] uppercase tracking-widest text-white/40">
                    Session {String(i + 1).padStart(2, "0")}
                  </div>
                  <div className="mt-2 font-medium">{t}</div>
                  <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    ready
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="mx-auto max-w-6xl px-6 py-20">
          <div className="max-w-xl">
            <div className="text-xs uppercase tracking-[0.2em] text-white/50">
              Features
            </div>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
              A control room for your classroom.
            </h2>
          </div>
          <ul className="mt-12 grid gap-6 md:grid-cols-2">
            {FEATURES.map((f, i) => (
              <li
                key={f.title}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur-xl transition hover:border-white/25"
              >
                <div className="pointer-events-none absolute -top-16 -right-20 h-40 w-40 rounded-full bg-gradient-to-br from-indigo-500/30 to-fuchsia-500/30 blur-3xl transition-opacity group-hover:opacity-80" />
                <div className="relative flex items-center gap-3">
                  <div className="grid h-8 w-8 place-items-center rounded-lg border border-white/15 bg-white/5 text-xs font-semibold text-white/80">
                    0{i + 1}
                  </div>
                  <h3 className="text-xl font-semibold">{f.title}</h3>
                </div>
                <p className="relative mt-4 text-sm leading-relaxed text-white/70">
                  {f.body}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* HOW IT WORKS */}
        <section id="how" className="mx-auto max-w-6xl px-6 py-20">
          <div className="max-w-xl">
            <div className="text-xs uppercase tracking-[0.2em] text-white/50">
              Flow
            </div>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
              Four steps. No ceremony.
            </h2>
          </div>
          <ol className="mt-12 grid gap-6 md:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative">
                <div className="mb-3 text-5xl font-semibold tabular-nums bg-gradient-to-br from-cyan-300 to-fuchsia-300 bg-clip-text text-transparent">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <h3 className="text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">
                  {s.body}
                </p>
                {i < STEPS.length - 1 && (
                  <div
                    aria-hidden
                    className="absolute top-8 right-0 hidden h-px w-12 translate-x-full bg-gradient-to-r from-white/40 to-transparent md:block"
                  />
                )}
              </li>
            ))}
          </ol>
        </section>

        {/* FOOTER CTA */}
        <section className="relative mx-auto max-w-6xl px-6 py-24 text-center">
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-16 backdrop-blur-xl">
            <h2 className="text-[clamp(2rem,6vw,4.5rem)] font-semibold leading-[1.05] tracking-[-0.02em]">
              <span className="bg-gradient-to-br from-white via-indigo-200 to-fuchsia-200 bg-clip-text text-transparent">
                Light it up.
              </span>
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-white/70">
              Spin up a course in minutes. Your students will thank you.
            </p>
            <Link
              to={PRODUCT.primaryCta.to}
              className="v3-cta mt-10 inline-flex h-12 items-center gap-2 rounded-full px-8 text-sm font-medium text-white"
            >
              {PRODUCT.primaryCta.label} <span aria-hidden>→</span>
            </Link>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/10 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 text-sm text-white/50">
          <div>© {new Date().getFullYear()} {PRODUCT.name}</div>
          <div className="text-[11px] uppercase tracking-widest">
            variant 03 · aurora glass
          </div>
        </div>
      </footer>

      <style>{`
        .v3-blob {
          position: absolute;
          width: 55vmax;
          height: 55vmax;
          border-radius: 9999px;
          filter: blur(90px);
          opacity: 0.5;
          mix-blend-mode: screen;
        }
        .v3-blob-a { top: -20vmax; left: -20vmax; background: radial-gradient(circle at 30% 30%, #6366F1, transparent 60%); animation: v3-float-a 18s ease-in-out infinite; }
        .v3-blob-b { top: 10vmax; right: -25vmax; background: radial-gradient(circle at 50% 50%, #D946EF, transparent 60%); animation: v3-float-b 22s ease-in-out infinite; }
        .v3-blob-c { bottom: -25vmax; left: 25vmax; background: radial-gradient(circle at 70% 30%, #22D3EE, transparent 60%); animation: v3-float-c 26s ease-in-out infinite; }
        @keyframes v3-float-a { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(6vw, 4vh) scale(1.1); } }
        @keyframes v3-float-b { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(-6vw, -3vh) scale(1.08); } }
        @keyframes v3-float-c { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(4vw, -6vh) scale(1.05); } }
        .v3-cta {
          background: linear-gradient(135deg, #6366F1 0%, #D946EF 100%);
          box-shadow: 0 10px 40px -10px rgba(217,70,239,0.55), inset 0 0 0 1px rgba(255,255,255,0.15);
          transition: transform 200ms ease, box-shadow 200ms ease, filter 200ms ease;
        }
        .v3-cta:hover {
          transform: translateY(-1px);
          filter: brightness(1.08);
          box-shadow: 0 14px 50px -12px rgba(217,70,239,0.75), inset 0 0 0 1px rgba(255,255,255,0.25);
        }
      `}</style>
    </div>
  )
}
