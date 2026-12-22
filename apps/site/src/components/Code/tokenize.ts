export type TokenKind = "text" | "keyword" | "string" | "name" | "type" | "quiet"

export type Token = { text: string; kind: TokenKind }

const keywords = new Set(["import", "from", "export", "const", "await", "async", "if", "return", "function", "as"])

function wordKind(word: string, before: string, next: string | undefined): TokenKind {
  if (keywords.has(word)) {
    return "keyword"
  }

  if (next === "(") {
    return "name"
  }

  return word === "unknown" || (/^[A-Z]/.test(word) && /(?:: |\bas )$/.test(before)) ? "type" : "text"
}

function tokenizeTypeScript(line: string): Token[] {
  const tokens: Token[] = []

  for (const match of line.matchAll(/("[^"]*")|(`[^`]*`)|([A-Za-z_$][\w$]*)|(\s+)|./g)) {
    const [text, string, template, word, space] = match

    if (string) {
      tokens.push({ text, kind: "string" })
    } else if (template) {
      // Splits around each ${value}, so every second part is an expression.
      const parts = template.split(/(?<=\$\{)|(?=\})/)
      tokens.push(...parts.map((part, index): Token => ({ text: part, kind: index % 2 ? "text" : "string" })))
    } else if (word) {
      tokens.push({ text, kind: wordKind(word, line.slice(0, match.index), line[match.index + word.length]) })
    } else {
      tokens.push({ text, kind: space ? "text" : "quiet" })
    }
  }

  return tokens
}

/** Splits one line of TypeScript or shell into the runs that get their own color. */
export function tokenize(line: string): Token[] {
  if (/^(?:#|\/\/)/.test(line)) {
    return [{ text: line, kind: "quiet" }]
  }

  // A command continues on lines that start with a flag.
  if (/^\s+--/.test(line)) {
    return [{ text: line, kind: "text" }]
  }

  const command = /^(\$ )?(npx|pnpm)(.*)$/.exec(line)

  if (command) {
    const [, prompt = "", program, rest] = command

    return [
      { text: prompt, kind: "quiet" },
      { text: program, kind: "name" },
      { text: rest, kind: "text" }
    ]
  }

  return tokenizeTypeScript(line)
}
