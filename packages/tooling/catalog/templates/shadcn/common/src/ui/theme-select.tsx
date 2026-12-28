import { useTheme } from "@buildkitgg/shadcn-theme"
import { Label } from "@buildkitgg/shadcn/label"
import { NativeSelect, NativeSelectOption } from "@buildkitgg/shadcn/native-select"
import { useId } from "react"
import { theme } from "./theme"

/** Lets people choose the light or dark theme, or follow their device. */
export function ThemeSelect() {
  const id = useId()
  const { theme: choice, setTheme, isTheme } = useTheme(theme)

  return (
    <div className="flex items-center justify-end gap-2">
      <Label htmlFor={id}>Theme</Label>
      <NativeSelect
        id={id}
        value={choice}
        onChange={({ target }) => {
          if (isTheme(target.value)) {
            setTheme(target.value)
          }
        }}
      >
        <NativeSelectOption value="system">System</NativeSelectOption>
        <NativeSelectOption value="light">Light</NativeSelectOption>
        <NativeSelectOption value="dark">Dark</NativeSelectOption>
      </NativeSelect>
    </div>
  )
}
