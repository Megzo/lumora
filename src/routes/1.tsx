import { createFileRoute } from "@tanstack/react-router"

import { Variant2 } from "#/components/landing/Variant2"
import { VariantSwitcher } from "#/components/landing/VariantSwitcher"

export const Route = createFileRoute("/1")({ component: Page })

function Page() {
  return (
    <>
      <Variant2 />
      <VariantSwitcher />
    </>
  )
}
