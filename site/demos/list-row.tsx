import { useState } from "react";
import { Bug, Lightbulb, Paperclip, UserRound } from "lucide-react";

import { Chip } from "@/registry/components/chip/chip";
import { ListRow, ListRowText, SelectableList, type ListRowProps } from "@/registry/components/list-row/list-row";
import { defineDemo } from "../lib/demo";

const box = { width: "min(100%, 400px)", height: 320, display: "flex", flexDirection: "column", background: "var(--background)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-surface)" } as const;
const clip = { display: "inline-flex", alignItems: "center", gap: 2, color: "var(--text-muted)", flex: "none" } as const;

const reports = [
  { id: "1", app: "Accounts", kind: "bug", from: "si:zap", age: "2h", files: 2, read: false, message: "The passkey prompt opens twice when I sign in from the Apps store, and the second one never closes." },
  { id: "2", app: "DM", kind: "idea", from: "c:anil-with-a-very-long-name", age: "5h", files: 0, read: false, message: "Let me pin a conversation to the top." },
  { id: "3", app: "Store", kind: "bug", from: "Anonymous", age: "1d", files: 0, read: true, message: "Screenshots on the app page load slowly on a phone." },
  { id: "4", app: "Accounts", kind: "idea", from: "si:kit", age: "3d", files: 1, read: true, message: "Show which device each session is on." },
] as const;

/** An inbox: pick a report and it opens; opening marks it read. */
function Inbox() {
  const [chosen, setChosen] = useState("1");
  const [read, setRead] = useState<string[]>([]);
  return <div style={box}>
    <SelectableList label="Reports">
      {reports.map(report => <ListRow
        key={report.id}
        selected={report.id === chosen}
        unread={!report.read && !read.includes(report.id)}
        onSelect={() => { setChosen(report.id); setRead(list => [...list, report.id]); }}
        meta={<>
          <Chip size={20} tone="blue">{report.app}</Chip>
          <Chip size={20} tone={report.kind === "bug" ? "coral" : "amber"} icon={report.kind === "bug" ? <Bug /> : <Lightbulb />}>{report.kind === "bug" ? "Bug" : "Idea"}</Chip>
          <ListRowText><Chip size={20} variant="quiet" icon={<UserRound />} shrink>{report.from}</Chip></ListRowText>
          {report.files ? <span style={clip} aria-label={`${report.files} attachments`}><Paperclip size={14} aria-hidden />{report.files}</span> : null}
        </>}
        end={report.age}
      >{report.message}</ListRow>)}
    </SelectableList>
  </div>;
}

export default defineDemo<ListRowProps>({
  component: ListRow,
  props: { meta: <ListRowText>Silicon Accounts</ListRowText>, end: "2h", selected: true, unread: true, children: "The passkey prompt opens twice when I sign in from the Apps store." },
  hideControls: ["meta", "end"],
  Preview: ({ props }) => <div style={{ width: "min(100%, 400px)", background: "var(--background)", borderRadius: "var(--radius-surface)" }}><SelectableList label="Example"><ListRow {...props} /></SelectableList></div>,
  examples: [
    {
      title: "An inbox",
      description: "SelectableList holds the rows and scrolls once its parent gives it a height. Each ListRow is one button: chips and the sender on the first line with the age at its end, then the message, two lines at most. The open row has the muted fill and aria-current; unread rows are semibold until they're opened. The sender is in ListRowText, so it is the one item that ends in \"…\" when the row is narrow.",
      render: () => <Inbox />,
    },
  ],
  usage: `<SelectableList label="Reports">
  <ListRow selected unread end="2h" onSelect={() => open(report)}
    meta={<><Chip size={20} tone="blue">Accounts</Chip><ListRowText>si:zap</ListRowText></>}>
    The passkey prompt opens twice.
  </ListRow>
</SelectableList>`,
});
