import { DropdownField, Form, FormError, InputField } from "@buildkitgg/fluentui-tanstack-form"
import { ExampleResult } from "@buildkitgg/storybook-config/examples"
import { Button } from "@fluentui/react-components"
import { useForm } from "@tanstack/react-form"
import { useState } from "react"
import { describeMember, memberMessages, newMember, saveFailedMessage, type MemberFormProps } from "../memberForm.js"
import { useFormExampleStyles } from "./FormExample.styles.js"

const roles = [
  { value: "editor", text: "Editor" },
  { value: "viewer", text: "Viewer" }
]

/** A form that adds a member, with an error for a save that failed. */
export function TanstackFormMemberForm({ isSaveFailing }: MemberFormProps) {
  const classes = useFormExampleStyles()
  const [savedMember, setSavedMember] = useState<string>()

  const form = useForm({
    defaultValues: newMember,
    validators: { onSubmitAsync: async () => (isSaveFailing ? saveFailedMessage : undefined) },
    onSubmit: ({ value }) => setSavedMember(describeMember(value))
  })

  return (
    <Form form={form} className={classes.form}>
      <InputField form={form} name="name" label="Name" required={memberMessages.name} />
      <DropdownField form={form} name="role" label="Role" required={memberMessages.role} options={roles} />
      <FormError form={form} />
      <div className={classes.actions}>
        <Button type="submit" appearance="primary">
          Save
        </Button>
      </div>
      <ExampleResult label="Saved member">{savedMember ?? "Nothing saved yet"}</ExampleResult>
    </Form>
  )
}
