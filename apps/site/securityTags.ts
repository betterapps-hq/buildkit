import type { Plugin } from "vite-plus"

/**
 * What the landing page may load: its own scripts, styles, fonts, and images. Everything else is blocked, inline scripts
 * and styles included.
 */
const contentSecurityPolicy = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self'",
  "connect-src 'self'",
  "base-uri 'none'",
  "form-action 'none'"
].join("; ")

/**
 * Adds the page's content security policy and referrer policy as meta tags, since GitHub Pages can't send custom headers.
 * Only builds get them: the dev server relies on inline scripts and styles, which the policy blocks.
 */
export function securityTags(): Plugin {
  return {
    name: "buildkit-site:security-tags",
    apply: "build",
    transformIndexHtml: () => [
      {
        tag: "meta",
        attrs: { "http-equiv": "Content-Security-Policy", content: contentSecurityPolicy },
        injectTo: "head-prepend"
      },
      { tag: "meta", attrs: { name: "referrer", content: "same-origin" }, injectTo: "head-prepend" }
    ]
  }
}
