import { Project } from "ts-morph"
import { describe, expect, it } from "vite-plus/test"
import { prefixSources } from "./prefix.js"

const prefix = {
  name: "ui",
  themeVariables: new Set(["--radius-md", "--color-border", "--spacing"]),
  namedClasses: new Set(["border-b"])
}

/** What becomes of one module, and what sync couldn't tell about. */
function prefixed(source: string) {
  const project = new Project({ useInMemoryFileSystem: true })
  const file = project.createSourceFile("/src/ui/card.tsx", source)
  const left = prefixSources(project, prefix)

  return { source: file.getFullText(), left: left.map(({ text }) => text) }
}

describe("prefixSources", () => {
  it.each([
    ["a class attribute", '<p className="flex p-2" />', '<p className="ui:flex ui:p-2" />'],
    [
      "an attribute that ends in className",
      '<p containerClassName={"flex"} />',
      '<p containerClassName={"ui:flex"} />'
    ],
    ["a className in an object", '({ className: "flex" })', '({ className: "ui:flex" })'],
    [
      "cn deep in other calls",
      'mergeProps({ className: cn("flex", className) }, props)',
      'mergeProps({ className: cn("ui:flex", className) }, props)'
    ],
    [
      "conditions, without what they compare",
      'cn(side === "left" ? "left-0" : "right-0", open && "flex", size || "p-2")',
      'cn(side === "left" ? "ui:left-0" : "ui:right-0", open && "ui:flex", size || "ui:p-2")'
    ],
    ["the keys of an object in cn", 'cn({ "w-1 h-1": dot })', 'cn({ "ui:w-1 ui:h-1": dot })'],
    [
      "the classes of cva, without the names of its variants",
      'cva("flex", { variants: { size: { "icon-xs": "size-6" } }, defaultVariants: { size: "icon-xs" } })',
      'cva("ui:flex", { variants: { size: { "icon-xs": "ui:size-6" } }, defaultVariants: { size: "icon-xs" } })'
    ],
    [
      "a compound variant's class, without what it matches",
      'cva("flex", { compoundVariants: [{ size: "sm", className: "p-1" }] })',
      'cva("ui:flex", { compoundVariants: [{ size: "sm", className: "ui:p-1" }] })'
    ],
    [
      "a template, without the rest of a word",
      "cn(`flex ${size} p-2 w-${width}px h-1`)",
      "cn(`ui:flex ${size} ui:p-2 ui:w-${width}px ui:h-1`)"
    ],
    [
      "escapes in a raw string",
      String.raw`cn(String.raw${"`[.rdp-button\\_next>svg]:size-4`"})`,
      String.raw`cn(String.raw${"`ui:[.rdp-button\\_next>svg]:size-4`"})`
    ],
    [
      "theme variables, but not the page's or Tailwind's functions",
      '<p className="rounded-[min(var(--radius-md),var(--radius))] [--gap:--spacing(3)]" />',
      '<p className="ui:rounded-[min(var(--ui-radius-md),var(--radius))] ui:[--gap:--spacing(3)]" />'
    ],
    [
      "a utility that a selector looks for, but not another library's class",
      '<p className="[.border-b]:pb-2 [&_.recharts-dot]:p-0" />',
      `<p className="ui:[:is(.border-b,[class~='ui:border-b'])]:pb-2 ui:[&_.recharts-dot]:p-0" />`
    ],
    [
      "a theme variable set in a style",
      '({ style: { "--color-border": color } })',
      '({ style: { "--ui-color-border": color } })'
    ]
  ])("handles %s", (_, source, expected) => {
    expect(prefixed(`export const a = ${source}`).source).toBe(`export const a = ${expected}`)
  })

  it("leaves other strings alone, and returns those that could be classes", () => {
    const source =
      'import { a } from "flex"\nconst classes = "flex p-2"\nexport const b = <p title="Close" data-slot="table" />'

    expect(prefixed(source)).toEqual({ source, left: ["flex p-2"] })
  })
})
