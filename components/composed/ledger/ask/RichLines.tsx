import { richText } from "@/lib/ledger/chat-rich";

/** Answer text. Only bold is understood, everything else is shown as it is. */
export function RichLines({ text }: { text: string }) {
  return richText(text).map((line, row) => (
    <span className="rl" key={row}>
      {line.map((piece, index) =>
        piece.bold ? <b key={index}>{piece.text}</b> : <span key={index}>{piece.text}</span>,
      )}
    </span>
  ));
}
