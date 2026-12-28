import { Form, InputField, SelectField } from "@buildkitgg/shadcn-tanstack-form"
import { Button } from "@buildkitgg/shadcn/button"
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
  { value: "editor", label: "Editor" },
  { value: "viewer", label: "Viewer" }
]

function ExampleForm() {
  const [savedName, setSavedName] = useState<string>()

  const form = useForm({
    defaultValues: newMember,
    // Save the member here, such as with a server function.
    onSubmit: ({ value }) => setSavedName(value.name)
  })

  return (
    <main className="page">
      <h1>Add a member</h1>
      <Form form={form} className="grid gap-6">
        <InputField form={form} name="name" label="Name" required="Enter a name" />
        <SelectField form={form} name="role" label="Role" required="Choose a role" items={roles} />
        <Button type="submit" className="justify-self-start">
          Save
        </Button>
      </Form>
      <output className="mt-4 block">{savedName ? `Saved ${savedName}.` : null}</output>
    </main>
  )
}
