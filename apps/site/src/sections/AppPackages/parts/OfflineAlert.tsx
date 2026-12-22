import { Info, X } from "lucide-react"
import "./parts.css"

export function OfflineAlert() {
  return (
    <div className="part-alert">
      <Info />
      <span className="part-alert-title">You’re offline</span>
      <span className="part-alert-text">Your changes will save when you reconnect</span>
      <X />
    </div>
  )
}
