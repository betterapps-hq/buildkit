import type { AnyFormApi } from "@tanstack/react-form"
import type { RefObject } from "react"

type ControlRef = RefObject<HTMLElement | null>

// TanStack Form keeps no element refs, so a failed submit has nothing to focus. Each form's fields register here.
const controlsByForm = new WeakMap<AnyFormApi, Map<string, ControlRef>>()

const groupSelector = "[role='group'], [role='radiogroup']"

const itemSelector = "button, input, [role='radio'], [role='slider']"

const disabledSelector = ":disabled, [aria-disabled='true'], [data-disabled]"

/** False for a disabled control, and for a group whose items are all disabled. */
function canTakeFocus(control: HTMLElement): boolean {
  const items = control.matches(groupSelector) ? [...control.querySelectorAll(itemSelector)] : [control]

  return items.some((item) => !item.matches(disabledSelector))
}

/**
 * Checks the fields that show no error yet. TanStack Form refuses a first submit while an error shows, without checking
 * the other fields. This leaves out the form's own checks, because an app can save in them.
 */
async function checkOtherFields(form: AnyFormApi, controls: Map<string, ControlRef>) {
  await Promise.all(
    [...controls.keys()].map((name) => {
      const field = form.getFieldInfo(name).instance

      return field?.getMeta().errors.length === 0 ? field.validate("submit", { skipFormValidation: true }) : undefined
    })
  )
}

function focusFirstInvalidField(form: AnyFormApi, controls: Map<string, ControlRef>) {
  const [first] = [...controls]
    .flatMap(([name, { current }]) =>
      current && canTakeFocus(current) && form.getFieldMeta(name)?.errors.length ? [current] : []
    )
    .sort((a, b) => (a.compareDocumentPosition(b) === Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))

  first?.focus()
}

function watchForm(form: AnyFormApi): Map<string, ControlRef> {
  const controls = new Map<string, ControlRef>()
  let last = form.store.state

  // `onSubmitInvalid` belongs to the app, so this watches for a submit that ends with the form still invalid. The form
  // and this subscription hold each other, so both go together.
  form.store.subscribe(() => {
    const now = form.store.state
    // A submit can stop here if an error already shows. Whether later ones do too depends on the TanStack Form version.
    const isRefused = now.submissionAttempts > last.submissionAttempts && !now.canSubmit
    const isFinished = last.isSubmitting && !now.isSubmitting
    last = now

    if (!now.isValid && (isRefused || isFinished)) {
      // React renders first, so a control the app disabled while saving can take focus again.
      setTimeout(async () => {
        if (isRefused && !form.store.state.isSubmitting) {
          await checkOtherFields(form, controls)
        }

        // A submit that went on to check every field again takes focus when it finishes.
        if (!form.store.state.isSubmitting) {
          focusFirstInvalidField(form, controls)
        }
      })
    }
  })

  controlsByForm.set(form, controls)

  return controls
}

/** Lets a failed submit check this field, and focus it if it's the first invalid one. Returns a function to stop. */
export function registerControl(form: AnyFormApi, name: string, control: ControlRef): () => void {
  const controls = controlsByForm.get(form) ?? watchForm(form)
  controls.set(name, control)

  return () => {
    // Items in a list swap names when one is removed, so another field may have this name by now.
    if (controls.get(name) === control) {
      controls.delete(name)
    }
  }
}
