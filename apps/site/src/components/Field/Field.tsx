import { useEffect, useRef } from "react"
import { renderField } from "./renderField"

type FieldProps = { kind: "assembly" | "worktrees" | "contours" }

export function Field({ kind }: FieldProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current

    if (!canvas) {
      return
    }

    const motion = matchMedia("(prefers-reduced-motion: no-preference)")
    let stop: (() => void) | undefined

    function sync() {
      stop?.()
      stop = motion.matches && ref.current ? renderField(ref.current, kind) : undefined
    }

    sync()
    motion.addEventListener("change", sync)

    return () => {
      motion.removeEventListener("change", sync)
      stop?.()
    }
  }, [kind])

  return (
    <div className={`field field-${kind}`} aria-hidden="true">
      <canvas ref={ref} />
    </div>
  )
}
