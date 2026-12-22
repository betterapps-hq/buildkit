import { ChevronDown } from "lucide-react"
import "./parts.css"

export function PageSize() {
  return (
    <span className="part-page-size">
      Rows per page
      <span>
        50 <ChevronDown />
      </span>
    </span>
  )
}
