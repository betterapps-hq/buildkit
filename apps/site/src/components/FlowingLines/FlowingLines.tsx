import { useEffect, useRef } from "react"
import { renderFlowingLines } from "./renderFlowingLines"
import "./flowing-lines.css"

/** Blue lines that drift behind a section. A still of them shows until the animation starts, or in its place. */
export function FlowingLines() {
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
      stop = motion.matches && canvas ? renderFlowingLines(canvas) : undefined
    }

    sync()
    motion.addEventListener("change", sync)

    return () => {
      motion.removeEventListener("change", sync)
      stop?.()
    }
  }, [])

  return (
    <div className="flowing-lines" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  )
}
