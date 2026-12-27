import { DropdownField, Form, InputField } from "@buildkitgg/fluentui-tanstack-form"
import { Button, makeStyles, tokens } from "@fluentui/react-components"
import { useForm } from "@tanstack/react-form"
import { createFileRoute } from "@tanstack/react-router"
import { useState } from "react"

export const Route = createFileRoute("/example-form")({ component: ExampleForm })

interface Member {
  name: string
  role: string | null
}

const newMember: Member = { name: "", role: null }

const roles = [
  { value: "editor", text: "Editor" },
  { value: "viewer", text: "Viewer" }
]

const useStyles = makeStyles({
  form: { display: "grid", rowGap: tokens.spacingVerticalL },
  save: { justifySelf: "start" },
  saved: { display: "block", marginTop: tokens.spacingVerticalL }
})

function ExampleForm() {
  const styles = useStyles()
  const [savedName, setSavedName] = useState<string>()

  const form = useForm({
    defaultValues: newMember,
    // Save the member here, such as with a server function.
    onSubmit: ({ value }) => setSavedName(value.name)
  })

  return (
    <main className="page">
      <h1>Add a member</h1>
      <Form form={form} className={styles.form}>
        <InputField form={form} name="name" label="Name" required="Enter a name" />
        <DropdownField form={form} name="role" label="Role" required="Choose a role" options={roles} />
        <Button type="submit" appearance="primary" className={styles.save}>
          Save
        </Button>
      </Form>
      <output className={styles.saved}>{savedName ? `Saved ${savedName}.` : null}</output>
    </main>
  )
}
