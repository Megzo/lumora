import { createFileRoute } from "@tanstack/react-router"

import { Variant5 } from "#/components/landing/Variant5"
import { VariantSwitcher } from "#/components/landing/VariantSwitcher"

export const Route = createFileRoute("/4")({ component: Page })

function Page() {
  return (
    <>
      <Variant5 />
      <VariantSwitcher />
    </>
  )
}
