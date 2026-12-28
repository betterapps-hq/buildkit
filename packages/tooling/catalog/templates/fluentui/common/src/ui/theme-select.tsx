import { useTheme } from "@buildkitgg/fluentui-theme"
import { Field, makeStyles, Select } from "@fluentui/react-components"
import { theme } from "./theme"

const useStyles = makeStyles({
  field: { width: "fit-content", marginInlineStart: "auto" }
})

/** Lets people choose the light or dark theme, or follow their device. */
export function ThemeSelect() {
  const styles = useStyles()
  const { theme: choice, setTheme, isTheme } = useTheme(theme)

  return (
    <Field label="Theme" orientation="horizontal" className={styles.field}>
      <Select
        value={choice}
        onChange={(_event, { value }) => {
          if (isTheme(value)) {
            setTheme(value)
          }
        }}
      >
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </Select>
    </Field>
  )
}
