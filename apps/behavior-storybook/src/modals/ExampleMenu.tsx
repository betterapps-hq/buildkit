import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@buildkitgg/shadcn"
import type { ExampleMenuProps } from "./ModalExamples.js"

export function ExampleMenu({ label, item, onSelect }: ExampleMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>{label}</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={onSelect}>{item}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
