import { AlertRegion } from "@buildkitgg/shadcn-alerts-manager"
import { Form, InputField, SelectField } from "@buildkitgg/shadcn-react-hook-form"
import { Button } from "@buildkitgg/shadcn/button"
import { createFileRoute } from "@tanstack/react-router"
import { useForm } from "react-hook-form"
import { alerts } from "../ui/alerts"
import { modals } from "../ui/modals"
import { ThemeSelect } from "../ui/theme-select"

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
  const form = useForm({ defaultValues: newMember, mode: "onTouched" })

  // Save the member here, such as with a server function.
  function save(member: Member) {
    alerts.success({ id: "saved", title: `Saved ${member.name}` })
  }

  async function clear() {
    const isConfirmed = await modals.confirm({
      title: "Clear the form?",
      description: "You’ll lose what you entered.",
      confirmLabel: "Clear",
      cancelLabel: "Keep editing"
    })

    if (isConfirmed) {
      form.reset()
    }
  }

  return (
    <main className="page">
      <ThemeSelect />
      <h1>Add a member</h1>
      <Form form={form} onSubmit={save} className="grid gap-6">
        <InputField form={form} name="name" label="Name" required="Enter a name" />
        <SelectField form={form} name="role" label="Role" required="Choose a role" items={roles} />
        <div className="flex gap-2">
          <Button type="submit">Save</Button>
          <Button type="button" variant="outline" onClick={clear}>
            Clear
          </Button>
        </div>
        <AlertRegion manager={alerts} />
      </Form>
    </main>
  )
}
