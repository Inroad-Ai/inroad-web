import { Fragment } from "react";

import { parseInline, parseRichText } from "@/lib/ask/rich-text";

function Inline({ text }: { text: string }) {
  return (
    <>
      {parseInline(text).map((part, i) =>
        part.kind === "bold" ? (
          <strong key={i} className="font-sans-semibold">
            {part.text}
          </strong>
        ) : part.kind === "italic" ? (
          <em key={i}>{part.text}</em>
        ) : part.kind === "link" ? (
          <a
            key={i}
            href={part.href}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4 hover:text-ink-muted"
          >
            {part.text}
          </a>
        ) : (
          <Fragment key={i}>{part.text}</Fragment>
        ),
      )}
    </>
  );
}

/** An answer's text with its paragraphs, lists, bold, italics and links shown as such. */
export function RichText({ text }: { text: string }) {
  return (
    <div className="grid gap-2 text-sm text-ink">
      {parseRichText(text).map((block, i) =>
        block.kind === "heading" ? (
          <p key={i} className="mt-1 font-sans-semibold">
            <Inline text={block.text} />
          </p>
        ) : block.kind === "quote" ? (
          <blockquote key={i} className="border-l-2 border-line-strong pl-3 text-ink-muted">
            {block.lines.map((line, j) => (
              <Fragment key={j}>
                {j > 0 ? <br /> : null}
                <Inline text={line} />
              </Fragment>
            ))}
          </blockquote>
        ) : block.kind === "list" ? (
          <ul key={i} className="grid list-disc gap-1 pl-5">
            {block.items.map((item, j) => (
              <li key={j}>
                <Inline text={item} />
              </li>
            ))}
          </ul>
        ) : (
          <p key={i}>
            {block.lines.map((line, j) => (
              <Fragment key={j}>
                {j > 0 ? <br /> : null}
                <Inline text={line} />
              </Fragment>
            ))}
          </p>
        ),
      )}
    </div>
  );
}
