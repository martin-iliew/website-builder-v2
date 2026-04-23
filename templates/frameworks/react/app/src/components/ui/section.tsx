/* eslint-disable react-refresh/only-export-components */
import type { HTMLAttributes } from "react"

import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const sectionVariants = cva("relative w-full py-section-md", {
  variants: {
    tone: {
      default: "bg-default text-primary",
      subtle: "bg-subtle text-primary",
      muted: "bg-muted text-primary",
      inverse: "bg-inverse text-inverse",
      brand: "bg-brand text-on-brand",
    },
    height: {
      auto: "",
      screen: "min-h-svh",
    },
  },
  defaultVariants: {
    tone: "default",
    height: "auto",
  },
})

const sectionInnerVariants = cva("w-full px-container-padding", {
  variants: {
    width: {
      constrained: "mx-auto w-full max-w-7xl",
      wide: "mx-auto w-full max-w-360",
      full: "w-full",
    },
  },
  defaultVariants: {
    width: "constrained",
  },
})

type SectionProps = HTMLAttributes<HTMLElement> &
  VariantProps<typeof sectionVariants> &
  VariantProps<typeof sectionInnerVariants>

function Section({
  className,
  tone = "default",
  width = "constrained",
  height = "auto",
  children,
  ...props
}: SectionProps) {
  return (
    <section
      className={cn(sectionVariants({ tone, height }), className)}
      {...props}
    >
      <div className={cn(sectionInnerVariants({ width }))}>{children}</div>
    </section>
  )
}

export { Section, sectionVariants }
