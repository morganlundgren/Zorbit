import { cn } from "cn"

// Stor "varningsknapp" i CSS: randig ram + röd yta. Stilarna finns i index.css under ".hazard-button".
export default function HazardButton({ children, className, ...props }) {
  return (
    <button type="button" className={cn("hazard-button", className)} {...props}>
      <span className="hazard-button__face">{children}</span>
    </button>
  )
}
