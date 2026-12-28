const docs = __DOCS_URL__

export const links = {
  privacy: "/privacy",
  docs,
  packages: `${docs}packages/`,
  reference: `${docs}reference/`,
  storybook: __STORYBOOK_URL__,
  github: "https://github.com/betterapps-hq/buildkit"
}

/** The guide page for one package, such as `packageGuide("dev-domains")`. */
export function packageGuide(name: string) {
  return `${links.packages}${name}/`
}
