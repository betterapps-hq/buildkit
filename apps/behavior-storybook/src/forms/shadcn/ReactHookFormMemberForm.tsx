import { Form, FormError, InputField, SelectField } from "@buildkitgg/shadcn-react-hook-form"
import { Button } from "@buildkitgg/shadcn/button"
import { ExampleResult } from "@buildkitgg/storybook-config/examples"
import { useState } from "react"
import { useForm } from "react-hook-form"
import {
  describeMember,
  memberMessages,
  newMember,
  saveFailedMessage,
  type Member,
  type MemberFormProps
} from "../memberForm.js"

const roles = [
  { value: "editor", label: "Editor" },
  { value: "viewer", label: "Viewer" }
]

/** A form that adds a member, with an error for a save that failed. */
export function ReactHookFormMemberForm({ isSaveFailing }: MemberFormProps) {
  const [savedMember, setSavedMember] = useState<string>()
  const form = useForm<Member>({ defaultValues: newMember, mode: "onTouched" })

  return (
    <Form
      form={form}
      className="bk-form"
      onSubmit={(member) => {
        if (isSaveFailing) {
          form.setError("root", { message: saveFailedMessage })
        } else {
          setSavedMember(describeMember(member))
        }
      }}
    >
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
