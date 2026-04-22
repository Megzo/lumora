import { createFileRoute } from "@tanstack/react-router"

import { Variant6 } from "#/components/landing/Variant6"
import { VariantSwitcher } from "#/components/landing/VariantSwitcher"

export const Route = createFileRoute("/5")({ component: Page })

function Page() {
  return (
    <>
      <Variant6 />
      <VariantSwitcher />
    </>
  )
}
