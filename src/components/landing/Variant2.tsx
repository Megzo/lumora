import { Link } from "@tanstack/react-router"

import { FEATURES, PRODUCT, STEPS } from "./content"

/**
 * Variant 2 — Brutalist Raw.
 * Mono everywhere, heavy black borders, visible grid, flat color blocks,
 * zero rounded corners, custom rectangle button — no shadcn defaults.
 */
export function Variant2() {
  return (
    <div className="min-h-screen bg-[#FCFAF5] text-black [font-family:ui-monospace,'IBM_Plex_Mono',monospace]">
      {/* Marquee bar */}
      <div className="overflow-hidden border-b-4 border-black bg-[#FFD400] py-1">
        <div className="flex animate-[marquee_22s_linear_infinite] gap-12 whitespace-nowrap text-sm font-bold uppercase">
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i}>★ {PRODUCT.tagline} · lumora teaches live ·</span>
          ))}
        </div>
      </div>

      <header className="border-b-4 border-black">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="inline-flex items-center gap-2">
            <span className="inline-block h-4 w-4 border-2 border-black bg-black" />
            <span className="text-xl font-black uppercase tracking-tight">
              {PRODUCT.name}
            </span>
          </div>
          <nav className="hidden items-center gap-6 text-sm font-bold uppercase sm:flex">
            <a href="#features">[features]</a>
            <a href="#how">[how]</a>
            <Link to={PRODUCT.secondaryCta.to}>[sign-in]</Link>
          </nav>
          <Link
            to={PRODUCT.primaryCta.to}
            className="shadow-[6px_6px_0_0_#000] border-2 border-black bg-[#FF3B30] px-4 py-2 text-sm font-bold uppercase text-white transition hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[4px_4px_0_0_#000]"
          >
            Start &nbsp;→
          </Link>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section className="border-b-4 border-black">
          <div className="mx-auto grid max-w-6xl grid-cols-12 px-6 py-16 sm:py-24">
            <div className="col-span-12 lg:col-span-8">
              <div className="mb-4 inline-block border-2 border-black bg-[#00A3FF] px-2 py-1 text-xs font-bold uppercase text-white">
                &gt; live &amp; recorded learning.system
              </div>
              <h1 className="font-black uppercase leading-[0.88] tracking-[-0.02em] text-[clamp(3rem,11vw,9rem)]">
                Teach
                <br />
                <span className="bg-[#FFD400] px-2 outline outline-4 outline-black">
                  LIVE.
                </span>
                <br />
                Replay
                <br />
                <span className="italic">forever.</span>
              </h1>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to={PRODUCT.primaryCta.to}
                  className="shadow-[8px_8px_0_0_#000] border-4 border-black bg-[#FF3B30] px-6 py-3 text-base font-bold uppercase text-white transition hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[5px_5px_0_0_#000]"
                >
                  {PRODUCT.primaryCta.label} &nbsp;→
                </Link>
                <Link
                  to={PRODUCT.secondaryCta.to}
                  className="border-4 border-black bg-white px-6 py-3 text-base font-bold uppercase transition hover:bg-black hover:text-white"
                >
                  {PRODUCT.secondaryCta.label}
                </Link>
              </div>
            </div>
            <aside className="col-span-12 mt-12 lg:col-span-4 lg:mt-0">
              <div className="relative rotate-2 border-4 border-black bg-white p-4 shadow-[10px_10px_0_0_#000]">
                <div className="border-b-2 border-black pb-2 text-[10px] font-bold uppercase">
                  lumora://demo/seed-accounts.txt
                </div>
                <pre className="mt-3 whitespace-pre-wrap text-[12px] leading-relaxed">
{`> creator@example.com    // role: creator
> student@example.com    // role: student
> admin@example.com      // role: admin

password: demo1234

run with: bun run dev
url: http://localhost:3010`}
                </pre>
                <div className="mt-3 inline-block -rotate-3 border-2 border-black bg-[#FFD400] px-2 py-1 text-[10px] font-bold uppercase">
                  OK
                </div>
              </div>
            </aside>
          </div>
        </section>

        {/* FEATURES grid, with alternating colors */}
        <section id="features" className="border-b-4 border-black">
          <div className="mx-auto max-w-6xl border-black px-6 py-16">
            <h2 className="mb-10 flex items-center gap-3 text-3xl font-black uppercase">
              <span className="inline-block h-4 w-4 bg-black" />
              &gt;&nbsp;Features.txt
            </h2>
            <ul className="grid grid-cols-1 gap-0 sm:grid-cols-2">
              {FEATURES.map((f, i) => {
                const tones = [
                  "bg-[#FFD400]",
                  "bg-[#FF3B30] text-white",
                  "bg-[#00A3FF] text-white",
                  "bg-[#9DF571]",
                ]
                return (
                  <li
                    key={f.title}
                    className={`border-4 border-black ${tones[i % 4]} p-6 ${
                      i % 2 === 0 ? "sm:-mr-1" : "sm:-ml-1"
                    } ${i >= 2 ? "sm:-mt-1" : ""}`}
                  >
                    <div className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase">
                      <span className="inline-block h-2 w-2 bg-current" />
                      feat/{String(i + 1).padStart(3, "0")}
                    </div>
                    <h3 className="text-xl font-black uppercase">
                      {f.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed">{f.body}</p>
                  </li>
                )
              })}
            </ul>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how" className="border-b-4 border-black bg-black text-white">
          <div className="mx-auto max-w-6xl px-6 py-16">
            <h2 className="mb-10 flex items-center gap-3 text-3xl font-black uppercase">
              <span className="inline-block h-4 w-4 bg-[#FFD400]" />
              &gt;&nbsp;how.it.works
            </h2>
            <ol className="grid grid-cols-1 divide-y-4 divide-white sm:grid-cols-2 sm:divide-x-4 sm:divide-y-0 lg:grid-cols-4 lg:divide-x-4 lg:divide-y-0">
              {STEPS.map((s, i) => (
                <li key={s.title} className="p-6">
                  <div className="mb-3 font-black text-5xl text-[#FFD400]">
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <h3 className="text-lg font-black uppercase">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/80">
                    {s.body}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* FOOTER CTA */}
        <section className="bg-[#FFD400]">
          <div className="mx-auto max-w-6xl px-6 py-20 text-center">
            <h2 className="font-black uppercase leading-[0.9] tracking-tight text-[clamp(2.5rem,9vw,7rem)]">
              SHIP THE
              <br />
              <span className="bg-black px-4 text-[#FFD400]">
                CLASSROOM.
              </span>
            </h2>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link
                to={PRODUCT.primaryCta.to}
                className="shadow-[8px_8px_0_0_#000] border-4 border-black bg-white px-6 py-3 text-base font-bold uppercase transition hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[5px_5px_0_0_#000]"
              >
                {PRODUCT.primaryCta.label} &nbsp;→
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t-4 border-black bg-black text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 text-xs font-bold uppercase tracking-widest">
          <div>© {new Date().getFullYear()} — {PRODUCT.name}.exe</div>
          <div className="text-[#FFD400]">variant/02 — brutalist.raw</div>
        </div>
      </footer>

      <style>{`
        @keyframes marquee {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  )
}
