import { createFileRoute } from "@tanstack/react-router"

import { Variant3 } from "#/components/landing/Variant3"
import { VariantSwitcher } from "#/components/landing/VariantSwitcher"

export const Route = createFileRoute("/2")({ component: Page })

function Page() {
  return (
    <>
      <Variant3 />
      <VariantSwitcher />
    </>
  )
}
