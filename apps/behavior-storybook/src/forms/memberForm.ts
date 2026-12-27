/** What the example of a whole form saves. */
export type Member = { name: string; role: string | null }

export const newMember: Member = { name: "", role: null }

export const memberMessages = { name: "Enter a name", role: "Choose a role" } satisfies {
  [TName in keyof Member]: string
}

export const saveFailsLabel = "Make saves fail"

export const saveFailedMessage = "We couldn't save this member. Try again."

export const describeMember = ({ name, role }: Member) => `${name}, ${role}`

/** A form from one of the field packages. */
export type MemberFormProps = { isSaveFailing: boolean }
