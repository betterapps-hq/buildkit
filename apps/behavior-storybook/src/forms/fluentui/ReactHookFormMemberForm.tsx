import { DropdownField, Form, FormError, InputField } from "@buildkitgg/fluentui-react-hook-form"
import { ExampleResult } from "@buildkitgg/storybook-config/examples"
import { Button } from "@fluentui/react-components"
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
import { useFormExampleStyles } from "./FormExample.styles.js"

const roles = [
  { value: "editor", text: "Editor" },
  { value: "viewer", text: "Viewer" }
]

/** A form that adds a member, with an error for a save that failed. */
export function ReactHookFormMemberForm({ isSaveFailing }: MemberFormProps) {
  const classes = useFormExampleStyles()
  const [savedMember, setSavedMember] = useState<string>()
  const form = useForm<Member>({ defaultValues: newMember, mode: "onTouched" })

  return (
    <Form
      form={form}
      className={classes.form}
      onSubmit={(member) => {
        if (isSaveFailing) {
          form.setError("root", { message: saveFailedMessage })
        } else {
          setSavedMember(describeMember(member))
        }
      }}
    >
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
