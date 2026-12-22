import { CodeText, type CodeTextProps } from "./CodeText"
import "./code.css"

type Line = CodeTextProps["text"]

/** A line of code, or lines wrapped one way on wide screens and another on phones. */
export type CodeLine = Line | { wide: readonly Line[]; narrow: readonly Line[] }

type CodeProps = { lines: readonly CodeLine[] }

function layouts(line: CodeLine): { text: Line; className: string }[] {
  if (line instanceof Object && "wide" in line) {
    return [
      ...line.wide.map((text) => ({ text, className: "code-line wide-only" })),
      ...line.narrow.map((text) => ({ text, className: "code-line narrow-only" }))
    ]
  }

  return [{ text: line, className: "code-line" }]
}

export function Code({ lines }: CodeProps) {
  return (
    <pre className="code">
      <code>
        {lines.flatMap(layouts).map(({ text, className }, index) => (
          <span key={index} className={className}>
            <CodeText text={text} />
          </span>
        ))}
      </code>
    </pre>
  )
}
