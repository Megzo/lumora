import { Link } from "@tanstack/react-router"

import { FEATURES, PRODUCT, STEPS } from "./content"

/**
 * Variant 5 — Magazine / Paper.
 * Serif-forward editorial, journal-style columns, pull quotes, paper palette.
 */
export function Variant5() {
  return (
    <div className="min-h-screen bg-[#F7F1E3] text-[#1A1A1A] [font-family:'Iowan_Old_Style','Source_Serif_Pro',Georgia,serif]">
      <div className="mx-auto max-w-[1100px] px-6 py-8">
        {/* MASTHEAD */}
        <header className="flex flex-col gap-4 border-b border-[#1A1A1A] pb-4">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.3em] text-[#1A1A1A]/60">
            <div>Issue · 01 · {new Date().getFullYear()}</div>
            <div>the lumora · journal · of · online · teaching</div>
            <div>$0 · free edition</div>
          </div>
          <div className="flex items-end justify-between border-t border-b border-[#1A1A1A] py-4">
            <div className="text-xs uppercase tracking-widest">Vol I</div>
            <h1 className="text-center font-semibold italic leading-none text-[clamp(3rem,10vw,7rem)]">
              {PRODUCT.name}
            </h1>
            <div className="text-xs uppercase tracking-widest">No. 01</div>
          </div>
          <div className="text-center text-[11px] uppercase tracking-[0.3em] text-[#1A1A1A]/70">
            A weekly record of live classrooms and their afterlives.
          </div>
        </header>

        {/* LEAD STORY */}
        <section className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-8">
            <div className="mb-2 text-[10px] uppercase tracking-[0.3em] text-[#9E6A00]">
              Feature · Cover story
            </div>
            <h2 className="text-[clamp(2.25rem,6vw,4.5rem)] font-semibold leading-[1.02] tracking-tight">
              Teach live. <span className="italic">Replay forever.</span>
            </h2>
            <p className="mt-6 text-base leading-7 text-[#1A1A1A]/85 [column-count:1] sm:[column-count:2] sm:[column-gap:2.5rem]">
              <span className="float-left mr-3 mt-1 font-semibold italic text-6xl leading-none">
                L
              </span>
              umora is built on a stubborn idea — that the best moments of a
              class happen live, but the best learning keeps happening long
              after. {PRODUCT.sub} Nothing to install for your students, no
              conference line to memorise, no awkward Zoom recording
              post-mortem to stitch together the next morning.
              <br />
              <br />
              Built on LiveKit. Wrapped in a bit of opinionated taste. Shipped
              with a quiet Drizzle-backed SQLite that knows who is allowed to
              speak, who is allowed to watch, and who simply forgot their
              password for the fourth time this term.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                to={PRODUCT.primaryCta.to}
                className="inline-flex h-11 items-center border border-[#1A1A1A] bg-[#1A1A1A] px-6 text-sm uppercase tracking-[0.2em] text-[#F7F1E3] transition hover:bg-[#9E6A00]"
              >
                {PRODUCT.primaryCta.label}
              </Link>
              <Link
                to={PRODUCT.secondaryCta.to}
                className="inline-flex h-11 items-center border border-[#1A1A1A] px-6 text-sm uppercase tracking-[0.2em] transition hover:bg-[#1A1A1A]/5"
              >
                {PRODUCT.secondaryCta.label}
              </Link>
            </div>
          </div>

          <aside className="md:col-span-4">
            {/* Abstract letterpress illustration */}
            <svg
              viewBox="0 0 240 320"
              className="w-full max-w-[320px] text-[#1A1A1A]"
              aria-hidden
            >
              <rect x="0" y="0" width="240" height="320" fill="none" stroke="currentColor" />
              <circle cx="120" cy="120" r="70" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="120" cy="120" r="40" fill="#9E6A00" fillOpacity="0.6" />
              <path d="M30 220 Q120 180 210 220" stroke="currentColor" strokeWidth="1.5" fill="none" />
              <path d="M30 235 Q120 195 210 235" stroke="currentColor" strokeWidth="1" fill="none" />
              <path d="M30 250 Q120 210 210 250" stroke="currentColor" strokeWidth="0.6" fill="none" />
              <line x1="60" y1="280" x2="180" y2="280" stroke="currentColor" strokeWidth="1" />
              <text x="120" y="302" textAnchor="middle" fontFamily="serif" fontStyle="italic" fontSize="11">
                fig. 1 — a session, transcribed
              </text>
            </svg>
            <blockquote className="mt-8 border-l-2 border-[#9E6A00] pl-5 text-lg italic leading-snug">
              “The live class is the event. The recording is the library.”
              <footer className="mt-3 text-xs uppercase tracking-[0.2em] not-italic text-[#1A1A1A]/60">
                — A university somewhere in the Netherlands
              </footer>
            </blockquote>
          </aside>
        </section>

        {/* RULES */}
        <hr className="my-16 border-0 border-t border-[#1A1A1A]" />
        <hr className="-mt-14 mb-16 border-0 border-t border-[#1A1A1A]/30" />

        {/* FEATURES — newspaper columns */}
        <section id="features">
          <div className="text-center">
            <div className="text-[10px] uppercase tracking-[0.3em] text-[#9E6A00]">
              Section B · Apparatus
            </div>
            <h3 className="mt-2 text-3xl font-semibold italic">
              What you get, in the space of a long coffee.
            </h3>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-4">
            {FEATURES.map((f, i) => (
              <article key={f.title} className="border-t border-[#1A1A1A] pt-4">
                <div className="text-[10px] uppercase tracking-widest text-[#1A1A1A]/60">
                  Art. {String(i + 1).padStart(2, "0")}
                </div>
                <h4 className="mt-1 text-lg font-semibold leading-snug">
                  {f.title}
                </h4>
                <p className="mt-2 text-sm leading-6 text-[#1A1A1A]/85">
                  {f.body}
                </p>
              </article>
            ))}
          </div>
        </section>

        <hr className="my-16 border-0 border-t border-[#1A1A1A]/40" />

        {/* HOW IT WORKS */}
        <section id="how" className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <div className="text-[10px] uppercase tracking-[0.3em] text-[#9E6A00]">
              Section C · Procedure
            </div>
            <h3 className="mt-2 text-4xl font-semibold italic leading-none">
              The four motions.
            </h3>
            <p className="mt-6 text-sm leading-6 text-[#1A1A1A]/75">
              A short ritual, observed before and after every live session.
            </p>
          </div>
          <ol className="md:col-span-8">
            {STEPS.map((s, i) => (
              <li
                key={s.title}
                className="grid grid-cols-[auto_1fr] items-baseline gap-6 border-b border-[#1A1A1A]/30 py-6 last:border-b-0"
              >
                <div className="font-semibold italic text-5xl text-[#9E6A00]">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div>
                  <h4 className="text-2xl font-semibold">{s.title}</h4>
                  <p className="mt-2 text-sm leading-6 text-[#1A1A1A]/80">
                    {s.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <hr className="my-16 border-0 border-t border-[#1A1A1A]" />

        {/* CTA AS EDITORIAL */}
        <section className="text-center">
          <div className="text-[10px] uppercase tracking-[0.3em] text-[#9E6A00]">
            Concluding remarks
          </div>
          <p className="mx-auto mt-6 max-w-2xl text-2xl italic leading-snug">
            “Start a course today. The first lecture is always the shortest.”
          </p>
          <div className="mt-10">
            <Link
              to={PRODUCT.primaryCta.to}
              className="inline-flex h-12 items-center border border-[#1A1A1A] bg-[#1A1A1A] px-8 text-sm uppercase tracking-[0.3em] text-[#F7F1E3] transition hover:bg-[#9E6A00]"
            >
              {PRODUCT.primaryCta.label}
            </Link>
          </div>
        </section>

        <footer className="mt-20 border-t border-[#1A1A1A] pt-6 text-center text-[10px] uppercase tracking-[0.3em] text-[#1A1A1A]/60">
          © {new Date().getFullYear()} {PRODUCT.name} · variant 05 · magazine
          paper · printed with love
        </footer>
      </div>
    </div>
  )
}
