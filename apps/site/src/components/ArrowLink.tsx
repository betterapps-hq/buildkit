import { ArrowRight } from "lucide-react"
import { Link } from "./Link"

type ArrowLinkProps = { href: string; children: string }

export function ArrowLink({ href, children }: ArrowLinkProps) {
  return (
    <Link className="arrow-link" href={href}>
      {children}
      <ArrowRight />
    </Link>
  )
}
