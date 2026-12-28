import { useEffect, useRef } from "react"
import "./flowing-lines.css"

const assets = import.meta.env.BASE_URL

/**
 * Blue lines that drift behind a section. A still of them shows until the animation starts, or in its place. The still
 * and the shader load only once the section is near the screen, because compiling the shader holds up the page.
 */
export function FlowingLines() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current

    if (!canvas) {
      return
    }

    const motion = matchMedia("(prefers-reduced-motion: no-preference)")
    let isMounted = true
    let start: (() => (() => void) | undefined) | undefined
    let stop: (() => void) | undefined

    function sync() {
      stop?.()
      stop = motion.matches ? start?.() : undefined
    }

    async function load(target: HTMLCanvasElement) {
      const { renderFlowingLines } = await import("./renderFlowingLines")

      if (isMounted) {
        start = () => renderFlowingLines(target)
        sync()
      }
    }

    const nearby = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          nearby.disconnect()
          void load(canvas)
        }
      },
      { rootMargin: "50%" }
    )

    nearby.observe(canvas)
    motion.addEventListener("change", sync)

    return () => {
      isMounted = false
      nearby.disconnect()
      motion.removeEventListener("change", sync)
      stop?.()
    }
  }, [])

  return (
    <div className="flowing-lines" aria-hidden="true">
      <picture>
        <source media="(max-width: 640px)" srcSet={`${assets}flowing-lines-narrow.webp`} width="780" height="1950" />
        <img src={`${assets}flowing-lines.webp`} width="1920" height="1175" loading="lazy" alt="" />
      </picture>
      <canvas ref={ref} />
    </div>
  )
}
