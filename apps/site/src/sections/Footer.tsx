import { ArrowUp } from "lucide-react"
import { Link } from "../components/Link"
import { Logo } from "../components/Logo"
import { links, packageGuide } from "../links"
import "./footer.css"

const year = new Date().getUTCFullYear()

const groups = {
  Resources: {
    "Package guides": links.packages,
    "API reference": links.reference,
    Storybook: links.storybook,
    Examples: "#examples"
  },
  Packages: {
    Modals: packageGuide("modal-core"),
    Alerts: packageGuide("alert-core"),
    Themes: packageGuide("theme-core"),
    "All packages": links.packages
  },
  Tools: {
    "Dev domains": packageGuide("dev-domains"),
    Scaffolder: packageGuide("scaffolder"),
    "shadcn kit": packageGuide("shadcn-sync"),
    CLI: packageGuide("cli")
  },
  Project: {
    GitHub: links.github,
    Contributing: `${links.github}/blob/main/CONTRIBUTING.md`,
    Issues: `${links.github}/issues`,
    "MIT license": `${links.github}/blob/main/LICENSE`
  }
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <a href="#top" aria-label="Buildkit home">
              <Logo />
            </a>
            <p>Open-source TypeScript packages for everyday app behavior.</p>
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
        <div className="copyright">
          <span>
            © {year} <Link href="https://betterapps.io">Better Apps</Link>
          </span>
          <a href="#top">
            Back to top <ArrowUp />
          </a>
        </div>
      </div>
    </footer>
  )
}
