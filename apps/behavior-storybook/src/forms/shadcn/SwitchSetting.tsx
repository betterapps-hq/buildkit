import { Field, FieldLabel } from "@buildkitgg/shadcn/field"
import { Switch } from "@buildkitgg/shadcn/switch"
import { useId } from "react"

type SwitchSettingProps = { label: string; isOn: boolean; onChange: (isOn: boolean) => void }

/** A setting of the example itself, rather than a field in its form. */
export function SwitchSetting({ label, isOn, onChange }: SwitchSettingProps) {
  const id = useId()

  return (
    <Field orientation="horizontal">
      <Switch id={id} checked={isOn} onCheckedChange={onChange} />
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
    </Field>
  )
}
