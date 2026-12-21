import { Check, ChevronDown } from "lucide-react"
import { useId, useRef, useState, type KeyboardEvent } from "react"
import "./picker.css"

type PickerProps = { label: string; value: string; options: readonly string[]; onChange: (value: string) => void }

export function Picker({ label, value, options, onChange }: PickerProps) {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const id = useId()

  function close() {
    setOpen(false)
    trigger.current?.focus({ preventScroll: true })
  }

  function onKey(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Escape") {
      event.stopPropagation()
      close()

      return
    }

    const button = event.currentTarget
    const buttons = button.closest("fieldset")?.querySelectorAll("button")

    if (!buttons) {
      return
    }

    const count = buttons.length
    const index = Array.from(buttons).indexOf(button)

    const targets = new Map([
      ["ArrowDown", (index + 1) % count],
      ["ArrowUp", (index + count - 1) % count],
      ["Home", 0],
      ["End", count - 1]
    ])

    const next = targets.get(event.key)

    if (next !== undefined) {
      event.preventDefault()
      buttons[next].focus()
    }
  }

  return (
    <div
      className="picker"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false)
        }
      }}
    >
      <button
        type="button"
        ref={trigger}
        aria-label={`${label}, ${value}`}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault()
            setOpen(true)
          }
        }}
      >
        {value}
        <ChevronDown />
      </button>
      <fieldset id={id} hidden={!open} className="options" aria-label={label}>
        {options.map((option) => (
          <button
            type="button"
            key={option}
            aria-pressed={option === value}
            ref={(button) => {
              if (button && open && option === value) {
                button.focus({ preventScroll: true })
              }
            }}
            onKeyDown={onKey}
            onClick={() => {
              onChange(option)
              close()
            }}
          >
            {option}
            {option === value && <Check />}
          </button>
        ))}
      </fieldset>
    </div>
  )
}
