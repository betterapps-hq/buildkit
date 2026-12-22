import { CircleCheck, Mail } from "lucide-react"
import { Code, type CodeLine } from "../../components/Code/Code"
import { SmallTool } from "./SmallTool"
import "./api-mocker.css"

const mock: CodeLine[] = [
  "export function mockInbox(",
  "  api: ApiMockInstance,",
  "  messages: Message[]",
  ") {",
  {
    wide: ["  return api.get(messagesUrl, { data: messages })"],
    narrow: ["  return api.get(messagesUrl, {", "    data: messages", "  })"]
  },
  "}"
]

export function ApiMocker() {
  return (
    <SmallTool
      packageName="api-mocker"
      name="API mocker"
      purpose="Write a mock once, then use it in your unit tests and your Storybook stories. It’s built on MSW, so your app’s own request code still runs."
    >
      <div className="mock">
        <Code lines={mock} />
      </div>
      <ul className="mock-uses">
        <li>
          <h5>In a unit test</h5>
          <Code lines={["expect(await loadInbox())", "  .toEqual(messages)"]} />
          <p className="mock-passed">
            <CircleCheck />
            loads the inbox
          </p>
        </li>
        <li>
          <h5>In a Storybook story</h5>
          <p className="mock-inbox">Inbox</p>
          <p className="mock-message">
            <Mail />
            Lunch at noon?
          </p>
        </li>
      </ul>
    </SmallTool>
  )
}
