import { createFileRoute } from "@tanstack/react-router"

import { Variant1 } from "#/components/landing/Variant1"
import { VariantSwitcher } from "#/components/landing/VariantSwitcher"

export const Route = createFileRoute("/")({ component: Home })

function Home() {
  return (
    <>
      <Variant1 />
      <VariantSwitcher />
    </>
  )
}
