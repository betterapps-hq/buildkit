import postcss from "postcss"
import { describe, expect, it } from "vite-plus/test"
import {
  checkPrefixed,
  checkTailwindStylesheet,
  compileStyles,
  readPrefix,
  specificity,
  tailwindInput,
  tailwindStylesheet
} from "./css.js"

const cliCss = `@import "tailwindcss";
@import "tw-animate-css";

@custom-variant dark (&:is(.dark *));

:root {
  --primary: oklch(0.2 0 0);
}

@theme inline {
  --color-primary: var(--primary);
}

@layer base {
  body {
    @apply bg-background;
  }
}
`

/** The sublayer each of a stylesheet's rules sits in, keyed by its selector. */
function layersBySelector(css: string) {
  return Object.fromEntries(
    [...css.matchAll(/@layer (utilities\.u\d+) \{\n([^]*?)\n\}(?=\n@layer|\n$)/g)].flatMap(([, layer, body]) =>
      [...(body ?? "").matchAll(/^\s*(\S[^{\n]*?) \{/gm)].map(([, selector]) => [selector, layer])
    )
  )
}

function layerIndex(layer: string | undefined) {
  return Number(layer?.slice("utilities.u".length))
}

describe("specificity", () => {
  it.each([
    [".px-4", 1000],
    [".hover\\:bg-primary:hover", 2000],
    [".group-hover\\:x:is(:where(.group):hover *)", 2000],
    [".\\[\\&_svg\\]\\:size-4 svg", 1001],
    ['.data-\\[state\\=open\\]\\:p-2[data-state="open"]', 2000],
    [".x:where(.a, .b)", 1000],
    [".x::before", 1001],
    ["#id .x:not(.a, .b.c)", 1003000]
  ])("%s is %d", (selector, value) => {
    expect(specificity(selector)).toBe(value)
  })
})

describe("tailwindInput", () => {
  it("swaps Tailwind's full import for its theme and utilities and drops the CLI's base layer", () => {
    const input = tailwindInput(cliCss, process.cwd())

    expect(input).toContain('@import "tailwindcss/theme.css" layer(theme);')
    expect(input).not.toContain('@import "tailwindcss";')
    expect(input).not.toContain("@apply bg-background")
    expect(input).toContain('@import "tw-animate-css";')
  })
})

describe("compileStyles", () => {
  it("keeps Tailwind's precedence in layers, whatever order the stylesheets load in", async () => {
    const candidates = new Map([
      ["first", new Set(["md:px-6", "data-[state=open]:p-2", "flex"])],
      ["second", new Set(["px-4", "p-2", "hover:bg-primary", "bg-primary", "dark:bg-primary"])]
    ])

    const all = new Set([...candidates.values()].flatMap((words) => [...words]))
    const styles = await compileStyles(cliCss, process.cwd(), all, candidates, "@acme/icons/styles.css")
    const first = layersBySelector(styles.components.get("first") ?? "")
    const second = layersBySelector(styles.components.get("second") ?? "")

    // Equal specificity: Tailwind's order decides, so the later rule sits in a higher layer.
    expect(layerIndex(first[".md\\:px-6"])).toBeGreaterThan(layerIndex(second[".px-4"]))
    expect(layerIndex(second[".px-4"])).toBeGreaterThan(layerIndex(second[".p-2"]))
    // Higher specificity still wins over a later, less specific rule.
    expect(layerIndex(first['.data-\\[state\\=open\\]\\:p-2[data-state="open"]'])).toBeGreaterThan(
      layerIndex(first[".md\\:px-6"])
    )
    // Rules that never compete share a layer.
    expect(first[".flex"]).toBe(second[".p-2"])

    for (const css of [styles.shared, ...styles.components.values()]) {
      expect(css.startsWith("@layer properties, theme, base, components, utilities;\n@layer utilities.u0")).toBe(true)
    }

    expect(styles.shared).toContain('@import "@acme/icons/styles.css" layer(base);')
    expect(styles.shared).toContain("--primary: oklch(0.2 0 0)")
    expect(styles.shared).toContain(":where(a)[data-slot]")
    expect(styles.shared).not.toMatch(/^\.px-4/m)
    expect(styles.components.get("second")).not.toContain("md\\:px-6")
  })

  it("refuses stylesheets that load Tailwind plugins", async () => {
    await expect(
      compileStyles(`${cliCss}\n@plugin "./plugin.js";`, process.cwd(), new Set(["flex"]), new Map(), undefined)
    ).rejects.toThrow("Tailwind plugin or config")
  })
})

// The CLI's stylesheet maps every color its base layer applies; the shared fixture maps only the primary.
const styleCss = cliCss
  .replace('@import "tw-animate-css";', '@import "tw-animate-css";\n@import "shadcn/tailwind.css";')
  .replace(
    "--color-primary: var(--primary);",
    "--color-primary: var(--primary);\n  --color-background: var(--primary);"
  )

describe("a prefix", async () => {
  const base = process.cwd()
  const prefix = await readPrefix("ui", styleCss, base, ['"[.border-b]:pb-2 [&_.recharts-dot]:p-0"', "props.children"])

  const words = [
    "flex",
    "p-4",
    "md:hover:bg-primary",
    "animate-in",
    "slide-in-from-top-2",
    "animate-spin",
    "shimmer",
    "ring-3"
  ]

  const compiled = async (own: readonly string[], option?: typeof prefix) => {
    const styles = await compileStyles(
      styleCss,
      base,
      new Set(own),
      new Map([["one", new Set(own)]]),
      undefined,
      option
    )

    return `${styles.shared}\n${styles.components.get("one")}`
  }

  it("knows the theme's variables, without those the page sets itself", () => {
    expect([...prefix.themeVariables]).toEqual(expect.arrayContaining(["--spacing", "--radius-md", "--color-primary"]))
    expect(prefix.themeVariables).not.toContain("--primary")
    expect(prefix.themeVariables).not.toContain("--radius")
  })

  it("tells utilities in a selector from other classes, and finds them with and without the prefix", async () => {
    expect([...prefix.namedClasses]).toEqual(["border-b"])

    const css = await compiled(["ui:[:is(.border-b,[class~='ui:border-b'])]:pb-2"], prefix)

    expect(css).toContain(":is(:is(.border-b, [class~='ui:border-b'])) {")
  })

  it("changes only names in the compiled CSS", async () => {
    const own = await compiled(
      words.map((word) => `ui:${word}`),
      prefix
    )

    const plain = await compiled(words)

    const upTo = (css: string) =>
      css.slice(0, css.indexOf("@layer base {")).replaceAll(/:where\((:root|\.dark)\)/g, "$1")

    expect(
      upTo(own)
        .replaceAll("ui\\:", "")
        .replaceAll("--ui-", "--")
        .replaceAll(/\bui-(?=[a-z])/g, "")
    ).toBe(upTo(plain))
  })

  it("leaves nothing in the compiled CSS that another stylesheet on the page could share", async () => {
    const root = postcss.parse(
      await compiled(
        words.map((word) => `ui:${word}`),
        prefix
      )
    )

    const shared = new Set<string>()

    root.walkAtRules(/^(property|keyframes)$/, (rule) => {
      shared.add(rule.params)
    })
    root.walkDecls(/^--tw-/, (declaration) => {
      shared.add(declaration.prop)
    })
    expect([...shared].filter((name) => !/^(--)?ui-/.test(name))).toEqual([])

    const classes = new Set<string>()

    root.walkRules((rule) => {
      for (const [name] of rule.selector.matchAll(/\.(?:\\.|[\w-])+/g)) {
        classes.add(name)
      }
    })
    expect([...classes].filter((name) => !name.startsWith(String.raw`.ui\:`))).toEqual([".dark"])
    // The theme keeps shadcn's names and gives way to any other, so the components take the colors of the app they run in.
    expect(root.toString()).toContain("background-color: var(--primary)")
    expect(root.toString()).toMatch(/:where\(:root\) \{\s*--primary:/)
    expect(root.toString()).toContain(':where(a)[data-slot][class*="ui:"]')
  })

  it("prepares the stylesheet for an app's Tailwind with the same prefix", async () => {
    const css = await checkTailwindStylesheet(
      tailwindStylesheet(styleCss, base, undefined, prefix),
      base,
      ["ui:data-open:bg-primary", "ui:slide-in-from-top-2"],
      prefix
    )

    expect(css).toContain(String.raw`.ui\:data-open\:bg-primary`)
    expect(css).toContain("calc(2*var(--ui-spacing)*-1)")
  })

  it("stops on a class list that didn't get the prefix", async () => {
    const check = (text: string) => checkPrefixed(styleCss, base, [{ path: "card.tsx", text }], prefix)

    await expect(check("Close the menu")).resolves.toBeUndefined()
    await expect(check("flex p-4")).rejects.toThrow('"flex p-4" in card.tsx')
  })
})

describe("tailwindStylesheet", () => {
  it("sources the generated JavaScript and inlines the style's imports, leaving Tailwind to the app", () => {
    const stylesheet = tailwindStylesheet(styleCss, process.cwd(), "@acme/icons/styles.css")

    expect(stylesheet.startsWith('@import "@acme/icons/styles.css" layer(base);\n@source "./**/*.js";\n')).toBe(true)
    expect(stylesheet).not.toContain('@import "tailwindcss"')
    expect(stylesheet).not.toContain('@import "tw-animate-css"')
    expect(stylesheet).not.toContain('@import "shadcn/tailwind.css"')
    expect(stylesheet).toContain("--tw-enter-opacity")
    expect(stylesheet).toContain("@custom-variant data-open")
    expect(stylesheet).toContain("@keyframes accordion-down")
    expect(stylesheet).toContain("@custom-variant dark (&:is(.dark *));")
    expect(stylesheet).toContain("--primary: oklch(0.2 0 0)")
    expect(stylesheet).toContain("--color-primary: var(--primary)")
    expect(stylesheet).toContain("@apply bg-background")
  })

  it("compiles after the app's Tailwind, with shadcn's variants and the dark variant", async () => {
    const css = await checkTailwindStylesheet(
      tailwindStylesheet(styleCss, process.cwd(), "@acme/icons/styles.css"),
      process.cwd(),
      ["data-open:bg-primary", "dark:bg-primary", "animate-in"]
    )

    expect(css).toContain('.data-open\\:bg-primary:where([data-open]:not([data-open="false"]))')
    expect(css).toContain(".dark\\:bg-primary:is(.dark *)")
    // `@theme inline` puts the theme variable itself in the utility.
    expect(css).toContain("background-color: var(--primary)")
    expect(css).toContain("animation: enter")
  })

  it("refuses an import it can't inline", () => {
    expect(() => tailwindStylesheet('@import "tw-animate-css" layer(x);', process.cwd(), undefined)).toThrow(
      "Sync can't inline"
    )
  })
})
