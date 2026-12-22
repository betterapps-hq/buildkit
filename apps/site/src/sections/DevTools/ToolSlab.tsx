import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"
import { ArrowLink } from "../../components/ArrowLink"
import { packageGuide } from "../../links"

type ToolSlabProps = {
  /** The package's name without its scope, which is also the slab's anchor. */
  packageName: string
  name: string
  Icon: LucideIcon
  purpose: string
  children: ReactNode
}

/** One dev tool on its own dark slab, so where one tool ends and the next begins is clear. */
export function ToolSlab({ packageName, name, Icon, purpose, children }: ToolSlabProps) {
  return (
    <article id={packageName} className="slab night" aria-labelledby={`${packageName}-name`}>
      <div className="slab-head">
        <div className="slab-name">
          <span className="slab-icon">
            <Icon />
          </span>
          <h3 id={`${packageName}-name`}>{name}</h3>
          <p>@buildkitgg/{packageName}</p>
        </div>
        <div className="slab-purpose">
          <p>{purpose}</p>
          <ArrowLink href={packageGuide(packageName)}>{`${name} guide`}</ArrowLink>
        </div>
      </div>
      {children}
    </article>
  )
}
