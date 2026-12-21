import { X } from "lucide-react"
import { useEffect, useRef } from "react"
import type { ExampleId } from "../../frame/bridge"
import { EXAMPLES } from "./content"
import { Editor } from "./Editor"
import { Preview } from "./Preview"
import "./dialog.css"

export default function ExampleDialog({ id, onClose }: { id: ExampleId; onClose: () => void }) {
  const example = EXAMPLES.find((item) => item.id === id)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = dialog.current
    el?.showModal()

    return () => el?.close()
  }, [])

  if (!example) {
    return null
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="example-heading"
      className="sample"
      onClose={(event) => {
        if (!event.currentTarget.open) {
          onClose()
        }
      }}
    >
      <header>
        <h2 id="example-heading">{example.title}</h2>
        <button type="button" aria-label="Close example" onClick={() => dialog.current?.close()}>
          <X />
        </button>
      </header>
      <p>{example.description}</p>
      <div className="sample-body">
        <Preview example={example} />
        <Editor example={example} />
      </div>
    </dialog>
  )
}
