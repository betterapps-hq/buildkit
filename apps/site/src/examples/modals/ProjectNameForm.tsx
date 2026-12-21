import type { ModalManager } from "@buildkitgg/shadcn-modals-manager"
import { Check, Pencil, RotateCcw } from "lucide-react"
import { useEffect, useEffectEvent, useRef, useState } from "react"
import { report } from "../../frame/bridge"
import "./project.css"

const savedName = "Atlas"
const draft = "Atlas Mobile"

export function ProjectNameForm({ modals }: { modals: ModalManager }) {
  const [name, setName] = useState(draft)
  const [pending, setPending] = useState(true)
  const [discarded, setDiscarded] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const started = useRef(false)

  async function cancel() {
    setPending(true)
    report({ wire: [{ label: "confirm()", value: "pending", tone: "pending" }] })

    const discard = await modals.confirm({
      title: "Discard changes?",
      description: "The new name hasn’t been saved.",
      confirmLabel: "Discard",
      cancelLabel: "Keep editing",
      surfaceProps: { className: "decision" }
    })

    if (discard) {
      setName(savedName)
    }

    setPending(false)
    setDiscarded(discard)
    report({ wire: [{ label: "confirm()", value: String(discard), tone: "keyword" }] })
  }

  const openInitial = useEffectEvent(cancel)

  useEffect(() => {
    // The example opens on an unsaved edit, once per frame.
    if (!started.current) {
      started.current = true
      void openInitial()
    }

    // Prevent the initial dialog from moving focus away from the landing page.
    document.documentElement.inert = true

    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        document.documentElement.inert = false
      })
    )

    return () => {
      cancelAnimationFrame(id)
      document.documentElement.inert = false
    }
  }, [])

  // Enter on the safe action when tabbing into the frame. Once inside,
  // each dialog library manages its own focus order and Escape behavior.
  useEffect(() => {
    if (!pending) {
      return
    }

    function enter() {
      if (document.activeElement === document.body) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => document.querySelector<HTMLButtonElement>(".decision button")?.focus())
        })
      }
    }

    window.addEventListener("focus", enter)

    return () => window.removeEventListener("focus", enter)
  }, [pending])

  useEffect(() => {
    if (!pending && !discarded) {
      input.current?.focus()
    }
  }, [pending, discarded])

  if (pending) {
    return null
  }

  return (
    <div className="project-form">
      <label htmlFor="project-name">Project name</label>
      <input
        id="project-name"
        ref={input}
        value={name}
        onChange={(event) => {
          setName(event.target.value)
          setDiscarded(false)
        }}
      />
      <div>
        {discarded ? (
          <span className="restored">
            <Check /> Changes discarded
          </span>
        ) : (
          <span>
            <Pencil /> Editing
          </span>
        )}
        <button
          type="button"
          onClick={() => {
            if (name === savedName) {
              setName(draft)
            }

            void cancel()
          }}
        >
          Try again <RotateCcw />
        </button>
      </div>
    </div>
  )
}
