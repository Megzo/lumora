import { Link } from "@tanstack/react-router"

import { FEATURES, PRODUCT, STEPS } from "./content"

const TONES = ["#FFD9E6", "#B9F9C4", "#FFE27A", "#BEE1FF"]

/**
 * Variant 6 — Playful Retro Pop.
 * Chunky pill buttons with hard drop shadows, hand-drawn arrows, polaroid
 * cards, saturated mints & pinks, wobble animations, stickers.
 */
export function Variant6() {
  return (
    <div className="min-h-screen bg-[#FFF4DE] text-[#1b1f23] [font-family:'Nunito','Comic_Neue',ui-rounded,system-ui,sans-serif]">
      <header className="border-b-[3px] border-black">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="group inline-flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#FF6FB0] text-xl shadow-[3px_3px_0_0_#000] transition group-hover:-rotate-6">
              ★
            </span>
            <span className="text-2xl font-black">{PRODUCT.name}</span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-bold sm:flex">
            <a className="hover:underline" href="#features">
              Features
            </a>
            <a className="hover:underline" href="#how">
              How it works
            </a>
            <Link className="hover:underline" to={PRODUCT.secondaryCta.to}>
              Sign in
            </Link>
          </nav>
          <Link to={PRODUCT.primaryCta.to} className="v6-pill v6-pill-pink">
            {PRODUCT.primaryCta.label} <span aria-hidden>→</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6">
        {/* HERO */}
        <section className="relative grid grid-cols-1 items-center gap-10 py-16 sm:py-24 md:grid-cols-12">
          <div className="md:col-span-7">
            <div className="mb-5 inline-flex -rotate-2 items-center gap-2 border-[3px] border-black bg-[#FFE27A] px-3 py-1 shadow-[3px_3px_0_0_#000]">
              <span className="h-2 w-2 rounded-full bg-black" />
              <span className="text-xs font-black uppercase tracking-widest">
                new · teachers beta
              </span>
            </div>
            <h1 className="text-[clamp(3rem,10vw,7.5rem)] font-black leading-[0.9] tracking-tight">
              Teach
              <span className="mx-2 inline-block rotate-[-6deg] rounded-2xl bg-[#B9F9C4] px-4 pb-1 shadow-[6px_6px_0_0_#000] outline outline-[3px] outline-black">
                live!
              </span>
              <br />
              Replay
              <span className="mx-2 inline-block rotate-[4deg] rounded-2xl bg-[#FF6FB0] px-4 pb-1 text-white shadow-[6px_6px_0_0_#000] outline outline-[3px] outline-black">
                forever.
              </span>
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-[#1b1f23]/80">
              {PRODUCT.sub}
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link to={PRODUCT.primaryCta.to} className="v6-pill v6-pill-pink">
                {PRODUCT.primaryCta.label} <span aria-hidden>→</span>
              </Link>
              <Link
                to={PRODUCT.secondaryCta.to}
                className="v6-pill v6-pill-outline"
              >
                {PRODUCT.secondaryCta.label}
              </Link>
              <div className="relative">
                <ArrowDoodle className="absolute -top-10 -right-2 w-24 text-black" />
              </div>
            </div>
          </div>

          <div className="relative md:col-span-5">
            <Polaroid rotate={-4} tone="#FFD9E6" caption="Kickoff lecture">
              <div className="grid h-full grid-cols-3 gap-1">
                <div className="col-span-2 rounded-lg bg-[#1b1f23] p-2">
                  <div className="grid h-full place-items-center rounded-md bg-gradient-to-br from-[#FF6FB0] to-[#BEE1FF] text-4xl">
                    ▶
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-md bg-[#1b1f23]/80"
                    />
                  ))}
                </div>
              </div>
            </Polaroid>
            <Polaroid
              rotate={6}
              tone="#B9F9C4"
              caption="Recording is up!"
              className="absolute -bottom-6 -left-6 w-48 sm:w-56"
            >
              <div className="grid h-full grid-cols-5 gap-1">
                {[0.4, 0.6, 0.8, 0.5, 0.9].map((h, i) => (
                  <div
                    key={i}
                    className="rounded bg-[#1b1f23]"
                    style={{ height: `${h * 100}%`, alignSelf: "end" }}
                  />
                ))}
              </div>
            </Polaroid>
            <div className="absolute -right-4 -top-4 rotate-12 rounded-full border-[3px] border-black bg-[#FFE27A] px-3 py-2 text-[11px] font-black shadow-[3px_3px_0_0_#000]">
              100% cloud!
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="py-16">
          <div className="mb-10 inline-flex -rotate-1 items-center border-[3px] border-black bg-[#BEE1FF] px-3 py-1 shadow-[3px_3px_0_0_#000]">
            <span className="text-xs font-black uppercase tracking-widest">
              ✨ Features
            </span>
          </div>
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {FEATURES.map((f, i) => (
              <li
                key={f.title}
                className="v6-card group"
                style={{
                  background: TONES[i % TONES.length],
                  transform: `rotate(${i % 2 === 0 ? -0.75 : 0.5}deg)`,
                }}
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-full border-[3px] border-black bg-white text-lg shadow-[3px_3px_0_0_#000] transition group-hover:rotate-12">
                    0{i + 1}
                  </span>
                  <h3 className="text-xl font-black">{f.title}</h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#1b1f23]/85">
                  {f.body}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* HOW IT WORKS */}
        <section id="how" className="py-16">
          <div className="mb-10 inline-flex rotate-1 items-center border-[3px] border-black bg-[#FF6FB0] px-3 py-1 text-white shadow-[3px_3px_0_0_#000]">
            <span className="text-xs font-black uppercase tracking-widest">
              ✺ How it works
            </span>
          </div>
          <ol className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li
                key={s.title}
                className="v6-card"
                style={{
                  background: TONES[(i + 2) % TONES.length],
                  transform: `rotate(${i % 2 === 0 ? 0.5 : -1}deg)`,
                }}
              >
                <div className="mb-3 grid h-12 w-12 place-items-center rounded-full bg-white text-3xl font-black shadow-[3px_3px_0_0_#000]">
                  {i + 1}
                </div>
                <h3 className="text-lg font-black">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#1b1f23]/85">
                  {s.body}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* CTA */}
        <section className="my-16 relative">
          <div className="v6-card relative mx-auto max-w-4xl text-center" style={{ background: "#FFE27A", transform: "rotate(-0.5deg)" }}>
            <div className="pointer-events-none absolute -top-6 left-10 rotate-[-8deg] rounded-full border-[3px] border-black bg-[#FF6FB0] px-3 py-1 text-xs font-black uppercase text-white shadow-[3px_3px_0_0_#000]">
              high-five
            </div>
            <div className="pointer-events-none absolute -bottom-4 right-12 rotate-[6deg] rounded-full border-[3px] border-black bg-[#BEE1FF] px-3 py-1 text-xs font-black uppercase shadow-[3px_3px_0_0_#000]">
              🎉 let's go
            </div>
            <h2 className="text-[clamp(2.5rem,7vw,5rem)] font-black leading-[0.95]">
              Bring the fun back
              <br />
              to teaching.
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-base text-[#1b1f23]/80">
              Takes five minutes. No credit card. Your students are going to
              love you.
            </p>
            <div className="mt-8">
              <Link to={PRODUCT.primaryCta.to} className="v6-pill v6-pill-pink">
                {PRODUCT.primaryCta.label} <span aria-hidden>→</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t-[3px] border-black bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 text-xs font-bold">
          <div>© {new Date().getFullYear()} {PRODUCT.name}</div>
          <div className="text-[#1b1f23]/60">
            variant 06 · retro pop — keep it weird
          </div>
        </div>
      </footer>

      <style>{`
        .v6-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.85rem 1.25rem;
          border-radius: 9999px;
          font-weight: 800;
          letter-spacing: 0.01em;
          border: 3px solid #000;
          box-shadow: 6px 6px 0 0 #000;
          transition: transform 180ms ease, box-shadow 180ms ease;
        }
        .v6-pill:hover { transform: translate(3px, 3px); box-shadow: 3px 3px 0 0 #000; }
        .v6-pill-pink { background: #FF6FB0; color: #fff; }
        .v6-pill-outline { background: #fff; color: #1b1f23; }
        .v6-card {
          border: 3px solid #000;
          border-radius: 20px;
          padding: 1.5rem;
          box-shadow: 6px 6px 0 0 #000;
          transition: transform 200ms ease, box-shadow 200ms ease;
        }
        .v6-card:hover { transform: translate(3px, 3px) rotate(0); box-shadow: 3px 3px 0 0 #000; }
      `}</style>
    </div>
  )
}

function Polaroid({
  rotate,
  tone,
  caption,
  className = "",
  children,
}: {
  rotate: number
  tone: string
  caption: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      className={`relative inline-block border-[3px] border-black bg-white p-3 shadow-[8px_8px_0_0_#000] ${className}`}
      style={{ transform: `rotate(${rotate}deg)`, background: tone }}
    >
      <div className="aspect-[4/3] w-64 overflow-hidden rounded border-[2px] border-black bg-white sm:w-72">
        {children}
      </div>
      <div className="mt-3 text-center text-sm font-black">{caption}</div>
    </div>
  )
}

function ArrowDoodle({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 90"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M8 80 C 30 50, 40 15, 90 20" />
      <path d="M78 8 L 92 20 L 78 32" />
    </svg>
  )
}
