import { Monitor, Moon, Sun } from "lucide-react"
import "./parts.css"

export function ThemeSwitch() {
  return (
    <span className="part-theme">
      <span>
        <Sun />
      </span>
      <span>
        <Moon />
      </span>
      <span>
        <Monitor />
      </span>
    </span>
  )
}
