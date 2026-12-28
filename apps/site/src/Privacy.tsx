import { Link } from "./components/Link"
import { Logo } from "./components/Logo"
import { Footer } from "./sections/Footer"
import "./privacy.css"

export function Privacy() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header id="top" className="container privacy-header">
        <a href="/" aria-label="Buildkit home">
          <Logo />
        </a>
      </header>
      <main id="main" tabIndex={-1} className="container privacy">
        <h1>Privacy policy</h1>
        <p>
          Last updated <time dateTime="2026-12-27">December 27, 2026</time>
        </p>
        <p className="lead">
          This policy covers buildkit.gg, the website of Buildkit. It doesn’t cover apps that people build with our
          packages. Each app’s maker decides what it collects.
        </p>
        <h2>When you visit</h2>
        <p>
          Cloudflare delivers the site and receives your IP address and browser details with each request. It uses them
          to send you the page and to protect the site. Read{" "}
          <Link href="https://www.cloudflare.com/privacypolicy/">Cloudflare’s privacy policy</Link>.
        </p>
        <h2>Analytics cookies</h2>
        <p>
          If you accept analytics cookies, Google Analytics shows us how people use the home page and this page: which
          of them they open, whether they scroll to the end, the links they follow to other sites, where they came from,
          their device and browser, and their approximate location. The docs and Storybook aren’t counted. Until you
          accept, nothing loads from Google.
        </p>
        <p>
          Google Analytics sets two cookies, <code>_ga</code> and <code>_ga_325JLY0777</code>. They hold a random number
          that tells one browser from another, and last up to two years. We’ve turned off its advertising features, and
          we don’t use what it collects for ads. Google explains{" "}
          <Link href="https://policies.google.com/technologies/partner-sites">
            how it uses information from sites like ours
          </Link>
          .
        </p>
        <p>
          You can change your answer at any time with <strong>Cookie settings</strong> at the bottom of this page. If
          you decline, we stop counting your visits and delete these cookies. Your browser remembers your answer in its
          local storage.
        </p>
        <h2>Questions</h2>
        <p>
          Email <a href="mailto:hello@betterapps.io">hello@betterapps.io</a> with a question, or to ask us to delete
          what we have about you.
        </p>
      </main>
      <Footer />
    </>
  )
}
