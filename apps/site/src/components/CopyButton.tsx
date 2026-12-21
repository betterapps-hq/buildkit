import { Check, Copy } from "lucide-react"
import { useEffect, useState } from "react"

export function CopyButton({ value, label = "Copy code" }: { value: string; label?: string }) {
  const [message, setMessage] = useState("")
  useEffect(() => {
    if (!message) {
      return
    }

    const id = setTimeout(() => setMessage(""), 2000)

    return () => clearTimeout(id)
  }, [message, value])

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setMessage("Copied")
    } catch {
      setMessage("Copy failed")
    }
  }

  return (
    <button type="button" className="copy" onClick={copy} aria-label={label}>
      {message === "Copied" ? <Check /> : <Copy />}
      <span aria-live="polite">{message || "Copy"}</span>
    </button>
  )
}
