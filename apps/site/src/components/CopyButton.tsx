import { Check, Copy, X } from "lucide-react"
import { useEffect, useState } from "react"

const icons = { idle: Copy, copied: Check, failed: X }
const messages = { idle: "", copied: "Copied", failed: "Couldn’t copy. Select the command and copy it instead." }

type CopyButtonProps = { value: string; label: string; className?: string }

export function CopyButton({ value, label, className }: CopyButtonProps) {
  const [status, setStatus] = useState<keyof typeof icons>("idle")
  const Icon = icons[status]

  useEffect(() => {
    if (status === "idle") {
      return
    }

    const id = setTimeout(() => setStatus("idle"), 2000)

    return () => clearTimeout(id)
  }, [status])

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setStatus("copied")
    } catch {
      setStatus("failed")
    }
  }

  return (
    <>
      <button type="button" className={className} onClick={copy} aria-label={label}>
        <Icon />
      </button>
      <span className="visually-hidden" aria-live="polite">
        {messages[status]}
      </span>
    </>
  )
}
