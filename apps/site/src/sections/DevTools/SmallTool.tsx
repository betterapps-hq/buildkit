import type { ReactNode } from "react"
import { ArrowLink } from "../../components/ArrowLink"
import { packageGuide } from "../../links"
import "./small-tool.css"

type SmallToolProps = { packageName: string; name: string; purpose: string; children: ReactNode }

export function SmallTool({ packageName, name, purpose, children }: SmallToolProps) {
  return (
    <article className="small-tool" aria-labelledby={`${packageName}-name`}>
      <h4 id={`${packageName}-name`}>{name}</h4>
      <p className="small-tool-package">@buildkitgg/{packageName}</p>
      <p>{purpose}</p>
      <ArrowLink href={packageGuide(packageName)}>{`${name} guide`}</ArrowLink>
      {children}
    </article>
  )
}
