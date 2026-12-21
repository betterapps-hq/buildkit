import { ArrowLeft, ArrowRight, RotateCcw, Terminal } from "lucide-react"
import { useLayoutEffect, useRef, useState, type FormEvent } from "react"
import { CopyButton } from "../../components/CopyButton"
import "./wizard.css"

const create = "npx @buildkitgg/cli create app my-app"
const modes = ["Server-rendered", "Single-page app"]

const prompts = {
  mode: "Which mode?",
  localization: "Add localization?",
  locales: "Localization: Locales the app is translated into",
  review: "Review changes"
}

type Step = keyof typeof prompts

export function Scaffolder() {
  const [step, setStep] = useState<Step>("localization")
  const [mode, setMode] = useState(modes[0])
  const [localize, setLocalize] = useState("No")
  const [locales, setLocales] = useState("en")
  const [error, setError] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const previousStep = useRef(step)
  const localized = localize === "Yes"
  const steps: Step[] = ["mode", "localization"]

  if (localized) {
    steps.push("locales")
  }

  steps.push("review")
  const current = steps.indexOf(step)
  const answers = { mode, localization: localize, locales }

  const choices = {
    mode: { options: modes, onChange: setMode },
    localization: { options: ["Yes", "No"], onChange: setLocalize }
  }

  const review = step === "review"
  const flags = localized ? `--with i18n --set i18n.locales=${locales}` : "--no-i18n"
  const command = review ? `${create} --mode ${mode === modes[0] ? "ssr" : "spa"} ${flags}` : create

  useLayoutEffect(() => {
    if (previousStep.current !== step) {
      previousStep.current = step
      form.current
        ?.querySelector<HTMLElement>("input:checked, input[type=text], .wizard-reset")
        ?.focus({ preventScroll: true })
    }
  }, [step])

  function go(next: Step) {
    setError(false)
    setStep(next)
  }

  function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (review) {
      return
    }

    if (step === "locales" && !locales.split(",").every((tag) => /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(tag))) {
      setError(true)
      form.current?.querySelector("input")?.focus()

      return
    }

    go(steps[current + 1])
  }

  function reset() {
    setMode(modes[0])
    setLocalize("No")
    setLocales("en")
    go("mode")
  }

  return (
    <figure className="tool-box terminal" aria-label="Interactive Buildkit CLI preview">
      <figcaption>
        <span>
          <Terminal />
          Buildkit CLI
        </span>
        <code>my-app</code>
      </figcaption>
      <form ref={form} className="wizard" onSubmit={confirm}>
        <div className="wizard-command">
          <code>{command}</code>
          <CopyButton key={command} label="Copy create command" value={command} />
        </div>
        <div className="wizard-steps">
          {steps.slice(0, current).map(
            (id) =>
              id !== "review" && (
                <div className="wizard-answer" key={id}>
                  {prompts[id]}
                  <span>{answers[id]}</span>
                </div>
              )
          )}
          <fieldset className="wizard-question" key={step}>
            <legend>{prompts[step]}</legend>
            {(step === "mode" || step === "localization") && (
              <div className="wizard-choices">
                {choices[step].options.map((option) => (
                  <label key={option}>
                    <input
                      type="radio"
                      name={step}
                      value={option}
                      checked={option === answers[step]}
                      onChange={() => choices[step].onChange(option)}
                    />
                    {option}
                  </label>
                ))}
              </div>
            )}
            {step === "locales" && (
              <>
                <input
                  type="text"
                  value={locales}
                  aria-label="Locales"
                  aria-invalid={error}
                  aria-describedby="locale-hint"
                  onChange={(event) => {
                    setLocales(event.target.value)
                    setError(false)
                  }}
                />
                <small id="locale-hint" role={error ? "alert" : undefined}>
                  {error
                    ? "Enter language tags separated by commas, such as en,fr."
                    : "Separate language tags with commas, such as en,fr."}
                </small>
              </>
            )}
            {review && <p>Copy the command above to review the changes in your terminal before writing any files.</p>}
          </fieldset>
        </div>
        <div className="wizard-controls">
          {current > 0 ? (
            <button type="button" onClick={() => go(steps[current - 1])}>
              <ArrowLeft />
              Back
            </button>
          ) : (
            <small>↑/↓ to navigate</small>
          )}
          {review ? (
            <button className="wizard-reset" key="restart" type="button" onClick={reset}>
              <RotateCcw />
              Start over
            </button>
          ) : (
            <button className="wizard-confirm" key="confirm" type="submit">
              Confirm <ArrowRight />
            </button>
          )}
        </div>
      </form>
    </figure>
  )
}
