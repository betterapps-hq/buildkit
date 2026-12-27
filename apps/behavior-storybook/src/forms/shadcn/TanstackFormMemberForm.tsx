import { Form, FormError, InputField, SelectField } from "@buildkitgg/shadcn-tanstack-form"
import { Button } from "@buildkitgg/shadcn/button"
import { ExampleResult } from "@buildkitgg/storybook-config/examples"
import { useForm } from "@tanstack/react-form"
import { useState } from "react"
import { describeMember, memberMessages, newMember, saveFailedMessage, type MemberFormProps } from "../memberForm.js"

const roles = [
  { value: "editor", label: "Editor" },
  { value: "viewer", label: "Viewer" }
]

/** A form that adds a member, with an error for a save that failed. */
export function TanstackFormMemberForm({ isSaveFailing }: MemberFormProps) {
  const [savedMember, setSavedMember] = useState<string>()

  const form = useForm({
    defaultValues: newMember,
    validators: { onSubmitAsync: async () => (isSaveFailing ? saveFailedMessage : undefined) },
    onSubmit: ({ value }) => setSavedMember(describeMember(value))
  })

  return (
    <Form form={form} className="bk-form">
      <InputField form={form} name="name" label="Name" required={memberMessages.name} />
      <SelectField form={form} name="role" label="Role" required={memberMessages.role} items={roles} />
      <FormError form={form} />
      <div className="bk-form-actions">
        <Button type="submit">Save</Button>
      </div>
      <ExampleResult label="Saved member">{savedMember ?? "Nothing saved yet"}</ExampleResult>
    </Form>
  )
}
