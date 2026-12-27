import { ChevronDown } from "lucide-react"
import "./parts.css"

export function OwnerField() {
  return (
    <div className="part-field">
      <div className="part-field-label">Owner</div>
      <div className="part-field-control">
        Select a person <ChevronDown />
      </div>
      <div className="part-field-error">Choose an owner</div>
    </div>
  )
}
