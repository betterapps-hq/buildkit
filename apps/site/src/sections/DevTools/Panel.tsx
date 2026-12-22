import type { ReactNode } from "react"

type PanelProps = { title: string; text: string; children: ReactNode }

export function Panel({ title, text, children }: PanelProps) {
  return (
    <div className="panel">
      <div className="panel-head">
        <h4>{title}</h4>
        <p>{text}</p>
      </div>
      {children}
    </div>
  )
}
