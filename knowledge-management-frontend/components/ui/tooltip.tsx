import * as React from "react"
import { cn } from "@/lib/cn"

interface TooltipProps {
  children: React.ReactNode
  content: string
  side?: "top" | "bottom" | "left" | "right"
  className?: string
}

const Tooltip = React.forwardRef<HTMLDivElement, TooltipProps>(
  ({ children, content, side = "top", className }, ref) => {
    const [isVisible, setIsVisible] = React.useState(false)

    return (
      <div
        ref={ref}
        className="relative inline-block"
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
      >
        {children}
        {isVisible && (
          <div
            className={cn(
              "absolute z-50 px-2 py-1 text-xs text-primary-foreground bg-primary rounded-md shadow-lg whitespace-nowrap",
              side === "top" && "bottom-full left-1/2 transform -translate-x-1/2 mb-2",
              side === "bottom" && "top-full left-1/2 transform -translate-x-1/2 mt-2",
              side === "left" && "right-full top-1/2 transform -translate-y-1/2 mr-2",
              side === "right" && "left-full top-1/2 transform -translate-y-1/2 ml-2",
              className
            )}
          >
            {content}
            <div
              className={cn(
                "absolute w-0 h-0 border-4 border-transparent",
                side === "top" && "top-full left-1/2 transform -translate-x-1/2 border-t-primary",
                side === "bottom" && "bottom-full left-1/2 transform -translate-x-1/2 border-b-primary",
                side === "left" && "left-full top-1/2 transform -translate-y-1/2 border-l-primary",
                side === "right" && "right-full top-1/2 transform -translate-y-1/2 border-r-primary"
              )}
            />
          </div>
        )}
      </div>
    )
  }
)
Tooltip.displayName = "Tooltip"

export { Tooltip }
