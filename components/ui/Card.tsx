import * as React from "react"
import { cn } from "@/utils/cn"

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "rounded-xl border border-white/5 bg-black/40 backdrop-blur-xl shadow-xl transition-all duration-300 hover:border-white/10 hover:shadow-2xl hover:shadow-purple-500/10",
      className
    )}
    {...props}
  />
))
Card.displayName = "Card"

export { Card }
