import { createFileRoute } from "@tanstack/react-router"

import { Variant4 } from "#/components/landing/Variant4"
import { VariantSwitcher } from "#/components/landing/VariantSwitcher"

export const Route = createFileRoute("/3")({ component: Page })

function Page() {
  return (
    <>
      <Variant4 />
      <VariantSwitcher />
    </>
  )
}
