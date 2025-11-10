import * as React from "react"
import { cn } from "@/lib/cn"
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from "lucide-react"

export interface ToastProps {
  id: string
  title?: string
  description?: string
  variant?: "default" | "success" | "error" | "warning" | "info"
  duration?: number
  onClose?: (id: string) => void
}

const Toast = React.forwardRef<HTMLDivElement, ToastProps>(
  ({ id, title, description, variant = "default", onClose }, ref) => {
    const [isVisible, setIsVisible] = React.useState(true)

    React.useEffect(() => {
      const timer = setTimeout(() => {
        setIsVisible(false)
        setTimeout(() => onClose?.(id), 300)
      }, 5000)

      return () => clearTimeout(timer)
    }, [id, onClose])

    const handleClose = () => {
      setIsVisible(false)
      setTimeout(() => onClose?.(id), 300)
    }

    const icons = {
      default: Info,
      success: CheckCircle,
      error: AlertCircle,
      warning: AlertTriangle,
      info: Info,
    }

    const Icon = icons[variant]

    return (
      <div
        ref={ref}
        className={cn(
          "relative flex w-full items-center gap-3 rounded-lg border bg-card p-4 shadow-lg transition-all duration-300",
          isVisible ? "translate-x-0 opacity-100" : "translate-x-full opacity-0",
          variant === "success" && "border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950",
          variant === "error" && "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950",
          variant === "warning" && "border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950",
          variant === "info" && "border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950"
        )}
      >
        <Icon
          className={cn(
            "h-5 w-5 flex-shrink-0",
            variant === "success" && "text-green-600 dark:text-green-400",
            variant === "error" && "text-red-600 dark:text-red-400",
            variant === "warning" && "text-yellow-600 dark:text-yellow-400",
            variant === "info" && "text-blue-600 dark:text-blue-400"
          )}
        />
        <div className="flex-1">
          {title && (
            <div className="font-semibold text-sm text-foreground">{title}</div>
          )}
          {description && (
            <div className="text-sm text-muted-foreground">{description}</div>
          )}
        </div>
        <button
          onClick={handleClose}
          className="flex-shrink-0 rounded-md p-1 hover:bg-muted transition-colors"
          aria-label="Fechar notificação"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    )
  }
)
Toast.displayName = "Toast"

export { Toast }
