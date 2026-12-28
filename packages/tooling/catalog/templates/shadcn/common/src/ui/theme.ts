import { createShadcnTheme, getThemeInitScript } from "@buildkitgg/shadcn-theme"

// Follows the device until someone picks a theme, which their browser then remembers.
const options = { defaultTheme: "system", storageKey: "theme" } as const

/** The app's theme. Components read it with `useTheme(theme)`, and any code can call `theme.setTheme("dark")`. */
export const theme = createShadcnTheme(options)

/** Applies the theme before the page first shows. */
export const themeScript = getThemeInitScript(options)
