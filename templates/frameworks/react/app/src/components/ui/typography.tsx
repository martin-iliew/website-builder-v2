/* eslint-disable react-refresh/only-export-components */
import type { ElementType, HTMLAttributes, ReactNode } from "react"

import { cva } from "class-variance-authority"

import { cn } from "@/lib/utils"

const textConfig = {
  "display-x-large": { className: "display-xl", tag: "h1" },
  "display-large": { className: "display-lg", tag: "h1" },
  "display-medium": { className: "display-md", tag: "h2" },
  "display-small": { className: "display-sm", tag: "h2" },
  "display-x-small": { className: "display-xs", tag: "h3" },
  "heading-x-large": { className: "heading-xl", tag: "h3" },
  "heading-large": { className: "heading-lg", tag: "h4" },
  "heading-medium": { className: "heading-md", tag: "h5" },
  "heading-small": { className: "heading-sm", tag: "h6" },
  "heading-x-small": { className: "heading-xs", tag: "span" },
  "body-x-large": { className: "body-xl", tag: "p" },
  "body-large": { className: "body-lg", tag: "p" },
  "body-medium": { className: "body-md", tag: "p" },
  "body-small": { className: "body-sm", tag: "p" },
  "body-x-small": { className: "body-xs", tag: "span" },
  "label-large": { className: "label-lg", tag: "span" },
  "label-medium": { className: "label-md", tag: "span" },
  "label-small": { className: "label-sm", tag: "span" },
} as const

type TextVariant = keyof typeof textConfig

const textVariants = cva("", {
  variants: {
    variant: Object.fromEntries(
      Object.entries(textConfig).map(([variant, config]) => [variant, config.className])
    ) as Record<TextVariant, string>,
  },
  defaultVariants: {
    variant: "body-medium",
  },
})

type TextProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType
  children?: ReactNode
  className?: string
  variant?: TextVariant
}

function Text({
  as,
  children,
  className,
  variant = "body-medium",
  ...props
}: TextProps) {
  const Component = (as ?? textConfig[variant].tag) as ElementType

  return (
    <Component className={cn(textVariants({ variant }), className)} {...props}>
      {children}
    </Component>
  )
}

export { Text, textVariants }
export type { TextProps, TextVariant }
