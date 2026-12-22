import { packageGuide } from "../links"
import { Link } from "./Link"

type PackageLinkProps = { name: string }

/** A package's name, linked to its guide. */
export function PackageLink({ name }: PackageLinkProps) {
  return (
    <Link className="package-link" href={packageGuide(name)}>
      {name}
    </Link>
  )
}
