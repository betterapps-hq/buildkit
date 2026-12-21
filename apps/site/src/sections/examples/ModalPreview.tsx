import { ArrowRight, PanelsTopLeft, RotateCcw } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { FluentMark, ShadcnMark } from "../../components/LibraryMarks"
import { isFrameMessage } from "../../frame/bridge"

const libraries = [
  { id: "shadcn", label: "shadcn", Mark: ShadcnMark },
  { id: "fluentui", label: "Fluent UI", Mark: FluentMark }
] as const

export type Library = (typeof libraries)[number]["id"]

function Decision({ library }: { library: Library }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [result, setResult] = useState("pending")
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (
        event.origin === window.location.origin &&
        event.source === frame.current?.contentWindow &&
        isFrameMessage(event.data) &&
        event.data.state.wire[0]?.label === "confirm()"
      ) {
        setResult(event.data.state.wire[0].value)
      }
    }

    window.addEventListener("message", onMessage)

    return () => window.removeEventListener("message", onMessage)
  }, [])

  return (
    <>
      <div className="demo-stage">
        <iframe
          key={attempt}
          ref={frame}
          loading="lazy"
          title="Discard changes example"
          src={`${import.meta.env.BASE_URL}example.html?example=modals&library=${library}`}
        />
      </div>
      <div className="demo-bar result">
        <output aria-atomic="true">
          confirm() <ArrowRight />
          <span data-pending={result === "pending"}>{result}</span>
        </output>
        <button
          type="button"
          aria-label="Reset example"
          onClick={() => {
            setResult("pending")
            setAttempt(attempt + 1)
          }}
        >
          <RotateCcw />
          Reset
        </button>
      </div>
    </>
  )
}

export function ModalPreview({ library, onChange }: { library: Library; onChange: (value: Library) => void }) {
  return (
    <div className="demo-preview">
      <div className="demo-bar">
        <span>
          <PanelsTopLeft /> Preview
        </span>
        <div role="radiogroup" aria-label="UI library" className="switcher">
          {libraries.map(({ id, label, Mark }) => (
            <label key={id}>
              <input type="radio" name="library" checked={id === library} onChange={() => onChange(id)} />
              <Mark />
              {label}
            </label>
          ))}
        </div>
      </div>
      <Decision key={library} library={library} />
    </div>
  )
}
