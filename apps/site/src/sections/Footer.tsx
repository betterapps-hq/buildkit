import { Link } from "../components/Link"
import { Logo } from "../components/Logo"
import { links, packageGuide } from "../links"
import "./footer.css"

const year = new Date().getUTCFullYear()

const groups = {
  "App packages": {
    Modals: packageGuide("react-modals"),
    Alerts: packageGuide("react-alerts"),
    Themes: packageGuide("react-theme"),
    Routing: packageGuide("react-routing"),
    Preferences: packageGuide("react-preferences"),
    Configuration: packageGuide("react-configuration")
  },
  "Dev tools": {
    Scaffolder: packageGuide("scaffolder"),
    "Dev domains": packageGuide("dev-domains"),
    "shadcn sync": packageGuide("shadcn-sync")
  },
  Learn: {
    "Package guides": links.packages,
    "API reference": links.reference,
    Storybook: links.storybook
  },
  Project: {
    GitHub: links.github,
    "MIT license": `${links.github}/blob/main/LICENSE`
  }
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-links">
          <div className="footer-about">
            <a href="#top" aria-label="Back to the top">
              <Logo />
            </a>
            <p>App packages and dev tools for TypeScript projects.</p>
          </div>
          <nav aria-label="Footer">
            {Object.entries(groups).map(([title, items]) => (
              <div key={title}>
                <h2>{title}</h2>
                <ul>
                  {Object.entries(items).map(([label, href]) => (
                    <li key={label}>
                      <Link href={href}>{label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <p className="copyright">
          © {year} <Link href="https://betterapps.io">Better Apps</Link>
        </p>
      </div>
    </footer>
  )
}
