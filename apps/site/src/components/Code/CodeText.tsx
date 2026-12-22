import { tokenize, type Token } from "./tokenize"
import "./code.css"

export type CodeTextProps = { text: string | Token[] }

/** One line of code in color. Pass tokens for output that isn't code, such as an answer in a terminal. */
export function CodeText({ text }: CodeTextProps) {
  const tokens = Array.isArray(text) ? text : tokenize(text)

  return tokens.map((token, index) => (
    <span key={index} className={`code-${token.kind}`}>
      {token.text}
    </span>
  ))
}
