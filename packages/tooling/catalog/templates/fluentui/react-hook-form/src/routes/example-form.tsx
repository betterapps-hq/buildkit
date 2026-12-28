import { AlertRegion } from "@buildkitgg/fluentui-alerts-manager"
import { DropdownField, Form, InputField } from "@buildkitgg/fluentui-react-hook-form"
import { Button, makeStyles, tokens } from "@fluentui/react-components"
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
  { value: "editor", text: "Editor" },
  { value: "viewer", text: "Viewer" }
]

const useStyles = makeStyles({
  form: { display: "grid", rowGap: tokens.spacingVerticalL },
  actions: { display: "flex", columnGap: tokens.spacingHorizontalS }
})

function ExampleForm() {
  const styles = useStyles()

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
      <Form form={form} onSubmit={save} className={styles.form}>
        <InputField form={form} name="name" label="Name" required="Enter a name" />
        <DropdownField form={form} name="role" label="Role" required="Choose a role" options={roles} />
        <div className={styles.actions}>
          <Button type="submit" appearance="primary">
            Save
          </Button>
          <Button onClick={clear}>Clear</Button>
        </div>
        <AlertRegion manager={alerts} />
      </Form>
    </main>
  )
}
