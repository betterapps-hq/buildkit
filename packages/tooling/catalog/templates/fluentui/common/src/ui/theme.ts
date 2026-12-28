import { createFluentTheme } from "@buildkitgg/fluentui-theme"
import { getThemeInitScript } from "@buildkitgg/fluentui-theme/script"
import { webDarkTheme, webLightTheme } from "@fluentui/react-components"

// Follows the device until someone picks a theme, which their browser then remembers. `element` puts the `dark` class
// on <html>, so your own CSS can follow the theme too.
const options = { defaultTheme: "system", storageKey: "theme", element: {} } as const

/**
 * The app's theme. Components read it with `useTheme(theme)`, and any code can call `theme.setTheme("dark")`. To use your
 * brand's colors, pass your own Fluent themes here.
 */
export const theme = createFluentTheme({ ...options, lightTheme: webLightTheme, darkTheme: webDarkTheme })

/** Marks the page light or dark before it first shows. */
export const themeScript = getThemeInitScript(options)
