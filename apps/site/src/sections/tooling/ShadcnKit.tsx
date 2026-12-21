import { Check, Mail, Palette } from "lucide-react"
import { useState } from "react"
import { CopyButton } from "../../components/CopyButton"
import { Picker } from "../../components/Picker"
import "../shadcn-kit.css"

const styles = ["Vega", "Nova", "Maia", "Lyra", "Mira", "Luma", "Rhea", "Sera"]

export function ShadcnKit({ style, onChange }: { style: string; onChange: (style: string) => void }) {
  const [preview, setPreview] = useState(false)
  const [permission, setPermission] = useState("Can edit")
  const command = `npx @buildkitgg/shadcn-sync --style ${style.toLowerCase()}`

  return (
    <div className="tool-box kit">
      <div className="kit-bar">
        <span>
          <Palette />
          Component style
        </span>
        <Picker label="Component style" options={styles} value={style} onChange={onChange} />
      </div>
      <div className="kit-stage" data-style={style}>
        <form
          aria-label="Invite form preview"
          onSubmit={(event) => {
            event.preventDefault()
            setPreview(true)
          }}
        >
          <h3>Invite a teammate</h3>
          <label>
            <Mail />
            <input
              type="email"
              aria-label="Teammate email"
              required
              defaultValue="teammate@example.com"
              onChange={() => setPreview(false)}
            />
          </label>
          <div>
            {preview ? (
              <output>
                <Check />
                Preview only. No email sent.
              </output>
            ) : (
              <Picker
                label="Teammate permissions"
                options={["Can edit", "Can view"]}
                value={permission}
                onChange={setPermission}
              />
            )}
            {preview ? (
              <button
                type="button"
                key="reset"
                onClick={() => {
                  setPreview(false)
                  setPermission("Can edit")
                }}
              >
                Reset
              </button>
            ) : (
              <button type="submit" key="invite">
                Send invite
              </button>
            )}
          </div>
        </form>
      </div>
      <div className="kit-command">
        <code>{command}</code>
        <CopyButton key={style} value={command} label="Copy install command" />
      </div>
    </div>
  )
}
