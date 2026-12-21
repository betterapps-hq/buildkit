import { Field } from "../components/Field/Field"

const base = import.meta.env.BASE_URL

export function StackDiagram() {
  return (
    <figure className="stack" aria-label="The UI adapter sits above React bindings and a TypeScript core.">
      <img className="plates" alt="" src={`${base}stack.png`} width="736" height="736" fetchPriority="high" />
      <Field kind="assembly" />
      <img className="inlay" alt="" src={`${base}inlay.svg`} width="122" height="96" />
      <svg className="leaders wide" aria-hidden="true" viewBox="0 0 830 708">
        <path d="M571 183 656 98H736 M213 341 152 280H42 M578 498 639 559H747" />
        <circle cx="571" cy="183" r="4" />
        <circle cx="213" cy="341" r="4" />
        <circle cx="578" cy="498" r="4" />
        <text x="736" y="87" textAnchor="end">
          UI adapter
        </text>
        <text x="42" y="269">
          React bindings
        </text>
        <text x="747" y="579" textAnchor="end">
          TypeScript core
        </text>
      </svg>
      <svg className="leaders compact" aria-hidden="true" viewBox="0 0 390 378">
        <path d="M268 99 307 60H369 M90 176 65 151H19 M271 257 302 288H369" />
        <circle cx="268" cy="99" r="4" />
        <circle cx="90" cy="176" r="4" />
        <circle cx="271" cy="257" r="4" />
        <text x="369" y="50" textAnchor="end">
          UI adapter
        </text>
        <text x="19" y="141">
          React
        </text>
        <text x="369" y="306" textAnchor="end">
          TypeScript
        </text>
      </svg>
    </figure>
  )
}
