import { cn } from "@/lib/utils"
import type React from "react"

interface CardWrapperProps {
  children: React.ReactNode
  title: string
  className?: string
  description?: string
}

export function CardWrapper({ children, title, className, description }: CardWrapperProps) {
  return (
    <div className={cn("glass glow-border rounded-xl p-6 flex flex-col gap-4 transition-all duration-300", className)}>
      <div className="space-y-1">
        <h3 className="text-lg font-semibold tracking-tight text-balance">{title}</h3>
        {description && <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>}
      </div>
      <div className="flex-1">{children}</div>
    </div>
  )
}
