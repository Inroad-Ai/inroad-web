export interface RichPiece {
  text: string;
  bold: boolean;
}

/** Splits text with <b> into pieces, one list for each paragraph. Any other tag stays plain text. */
export function richText(text: string): RichPiece[][] {
  return text
    .split(/\n+/)
    .filter((line) => line.trim())
    .map((line) =>
      line
        .split(/(<b>[^<]*<\/b>)/)
        .filter(Boolean)
        .map((piece) => {
          const bold = /^<b>([^<]*)<\/b>$/.exec(piece)?.[1];
          return bold === undefined ? { text: piece, bold: false } : { text: bold, bold: true };
        }),
    );
}

export const plainText = (text: string) =>
  richText(text)
    .map((line) => line.map((piece) => piece.text).join(""))
    .join("\n");
