import type { ChildNode, Container } from "postcss"
import { Node, SyntaxKind, type Project } from "ts-morph"

/** The prefix a build puts on every class, and the names of Tailwind's theme variables, which carry it as well. */
export interface ClassPrefix {
  /** The prefix itself, such as `ui` for `ui:flex`. */
  readonly name: string
  /** Every variable the components' `@theme` declares, such as `--radius-md`. Tailwind emits it as `--ui-radius-md`. */
  readonly themeVariables: ReadonlySet<string>
  /** The utilities that other classes look for in a selector, such as `border-b` in `[.border-b]:pb-2`. */
  readonly namedClasses: ReadonlySet<string>
}

/** A string in the sources that has several words and isn't used as a class anywhere sync knows of. */
export interface UnprefixedText {
  readonly path: string
  readonly text: string
}

const classAttribute = /^(class|\w*className)$/i

/** Points `--radius-md` at `--ui-radius-md`. Tailwind's own `--spacing()` function has the same form, and stays. */
function prefixVariables(text: string, prefix: ClassPrefix) {
  return text.replace(/(?<![\w-])--[\w-]+(?![\w-]*\()/g, (name) =>
    prefix.themeVariables.has(name) ? `--${prefix.name}-${name.slice(2)}` : name
  )
}

/** The names of the classes a text's selectors may look for, such as `border-b` in `[.border-b]:pb-2`. */
export function selectorNames(text: string): string[] {
  return [...text.matchAll(/\.([a-z][\w-]*)/g)].flatMap(([, name]) => name ?? [])
}

/**
 * Lets a selector inside a class find a utility with the prefix, which the components set, and without it, which the
 * app they run in passes. An attribute selector needs no backslash, which the string and Tailwind would read differently.
 */
function prefixSelectors(word: string, prefix: ClassPrefix, quote: string) {
  return word.replace(/\.([a-z][\w-]*)/g, (match, name: string) =>
    prefix.namedClasses.has(name) ? `:is(${match},[class~=${quote}${prefix.name}:${name}${quote}])` : match
  )
}

/**
 * Puts the prefix on each word of a class string, which `open` starts: a quote, or the `}` of an expression in a
 * template literal, whose first word is then the end of another one.
 */
function prefixWords(text: string, prefix: ClassPrefix, open: string) {
  return prefixVariables(text, prefix).replace(/\S+/g, (word, index: number) =>
    open === "}" && index === 0 ? word : `${prefix.name}:${prefixSelectors(word, prefix, open === "'" ? '"' : "'")}`
  )
}

type TextNode = ReturnType<typeof textNodes>[number]

function textNodes(root: Node) {
  return root
    .getDescendants()
    .filter(
      (node) =>
        Node.isStringLiteral(node) ||
        Node.isNoSubstitutionTemplateLiteral(node) ||
        Node.isTemplateHead(node) ||
        Node.isTemplateMiddle(node) ||
        Node.isTemplateTail(node)
    )
}

/** Whether a value in an expression can be the expression's own value, unlike a condition or a comparison. */
function reachesValue(parent: Node, child: Node) {
  if (Node.isConditionalExpression(parent)) {
    return child !== parent.getCondition()
  }

  if (Node.isBinaryExpression(parent)) {
    const operator = parent.getOperatorToken().getKind()

    return (
      operator === SyntaxKind.BarBarToken ||
      operator === SyntaxKind.QuestionQuestionToken ||
      (operator === SyntaxKind.AmpersandAmpersandToken && child === parent.getRight())
    )
  }

  return (
    Node.isParenthesizedExpression(parent) ||
    Node.isJsxExpression(parent) ||
    Node.isArrayLiteralExpression(parent) ||
    Node.isObjectLiteralExpression(parent) ||
    Node.isAsExpression(parent) ||
    Node.isSatisfiesExpression(parent) ||
    Node.isTemplateExpression(parent) ||
    Node.isTemplateSpan(parent) ||
    Node.isTaggedTemplateExpression(parent)
  )
}

/**
 * Whether a string is a class list: what a `className` is set to, or what `cn` and `cva` are given. In `cva` the names
 * and defaults of variants aren't, and in `cn` the keys of an object are.
 */
function isClassList(node: TextNode): boolean {
  let child: Node = node
  let isKey = false

  for (const parent of node.getAncestors()) {
    if (Node.isPropertyAssignment(parent)) {
      const name = parent.getName().replace(/^["']|["']$/g, "")

      if (child === parent.getNameNode()) {
        isKey = true
      } else if (classAttribute.test(name)) {
        return true
      } else if (name === "defaultVariants" || name === "compoundVariants") {
        return false
      }
    } else if (Node.isJsxAttribute(parent)) {
      return !isKey && classAttribute.test(parent.getNameNode().getText())
    } else if (Node.isCallExpression(parent)) {
      const called = parent.getExpression().getText()

      return called === "cn" || (called === "cva" && !isKey)
    } else if (!reachesValue(parent, child)) {
      return false
    }

    child = parent
  }

  return false
}

/**
 * Puts the prefix on every class in the sources, and on the theme variables that classes and styles name. Returns the
 * strings it left alone that could still be classes, for `checkPrefixed` to check. The shadcn CLI has a prefix setting of
 * its own, but it misses classes that sit deeper in an expression, such as those in `mergeProps`.
 */
export function prefixSources(project: Project, prefix: ClassPrefix): UnprefixedText[] {
  const left: UnprefixedText[] = []

  for (const file of project.getSourceFiles()) {
    let source = file.getFullText()

    for (const node of textNodes(file).toReversed()) {
      const [start, end] = [node.getStart(), node.getEnd()]
      const raw = source.slice(start, end)
      const [open, close] = [/^["'`}]/.exec(raw)?.[0] ?? "", /(["'`]|\$\{)$/.exec(raw)?.[0] ?? ""]
      const text = raw.slice(open.length, raw.length - close.length)
      const isClass = isClassList(node)

      if (!isClass && /\S\s+\S/.test(text)) {
        left.push({ path: file.getBaseName(), text })
      }

      const next = isClass ? prefixWords(text, prefix, open) : prefixVariables(text, prefix)

      source = `${source.slice(0, start)}${open}${next}${close}${source.slice(end)}`
    }

    file.replaceWithText(source)
  }

  return left
}

/**
 * Prepares a stylesheet for a Tailwind with this prefix: what it applies, the theme variables it reads, and its plain
 * rules for classes that are also utilities, such as shadcn's `.shimmer`. Tailwind prefixes the utilities themselves. The
 * theme's own values lose their specificity, so those of the app the components run in win, whichever comes first.
 */
export function prefixStylesheet(root: Container<ChildNode>, prefix: ClassPrefix) {
  const utilities = new Set<string>()

  root.walkAtRules("utility", (rule) => {
    utilities.add(rule.params)
  })
  root.walkAtRules("apply", (rule) => {
    rule.params = rule.params.replace(/\S+/g, (word) => (word === "!important" ? word : `${prefix.name}:${word}`))
  })
  root.walkRules((rule) => {
    rule.selector = rule.selector.replace(/\.([\w-]+)/g, (match, name: string) =>
      utilities.has(name) ? `.${prefix.name}\\:${name}` : match
    )

    if (rule.selector === ":root" || rule.selector === ".dark") {
      rule.selector = `:where(${rule.selector})`
    }
  })
  root.walkDecls((declaration) => {
    declaration.value = declaration.value.replace(/var\(\s*--[\w-]+/g, (match) => prefixVariables(match, prefix))
  })
}

/**
 * Renames what a compiled stylesheet would otherwise share with the rest of the page: Tailwind's internal `--tw-*`
 * variables, registered properties and animations. Another Tailwind on the page can set or define the same ones.
 */
export function renameGlobals(root: Container<ChildNode>, prefix: ClassPrefix) {
  const properties = new Set<string>()
  const animations = new Set<string>()

  root.walkAtRules("property", (rule) => {
    properties.add(rule.params)
  })
  root.walkAtRules("keyframes", (rule) => {
    animations.add(rule.params)
    rule.params = `${prefix.name}-${rule.params}`
  })

  const renameProperties = (text: string) =>
    text.replace(/--[\w-]+/g, (name) =>
      name.startsWith("--tw-") || properties.has(name) ? `--${prefix.name}-${name.slice(2)}` : name
    )

  root.walkAtRules("property", (rule) => {
    rule.params = renameProperties(rule.params)
  })
  root.walkDecls((declaration) => {
    declaration.prop = renameProperties(declaration.prop)
    declaration.value = renameProperties(declaration.value)

    if (/^(animation|animation-name|--[\w-]*animate-[\w-]+)$/.test(declaration.prop)) {
      declaration.value = declaration.value.replace(/[\w-]+/g, (word) =>
        animations.has(word) ? `${prefix.name}-${word}` : word
      )
    }
  })
}
