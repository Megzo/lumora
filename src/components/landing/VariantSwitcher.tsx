import { Link, useRouterState } from "@tanstack/react-router"

import { LANDING_PATHS, type LandingPath } from "./content"

const LABELS: Record<LandingPath, string> = {
  "/": "◯",
  "/1": "1",
  "/2": "2",
  "/3": "3",
  "/4": "4",
  "/5": "5",
}

export function VariantSwitcher() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })

  return (
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
      <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-white/20 bg-black/80 px-1.5 py-1 shadow-lg backdrop-blur">
        <span className="px-2 text-[10px] font-medium uppercase tracking-widest text-white/60">
          variants
        </span>
        {LANDING_PATHS.map((path) => {
          const active = pathname === path
          return (
            <Link
              key={path}
              to={path}
              className={[
                "inline-flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-xs font-medium transition",
                active
                  ? "bg-white text-black"
                  : "text-white/80 hover:bg-white/10",
              ].join(" ")}
              aria-current={active ? "page" : undefined}
              aria-label={path === "/" ? "Default" : `Variant ${LABELS[path]}`}
            >
              {LABELS[path]}
            </Link>
          )
        })}
      </div>
    </div>
  )
}
