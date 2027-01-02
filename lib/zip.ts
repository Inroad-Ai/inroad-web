/** A zip of text parts, stored uncompressed so no library is needed. A .docx is one. */

function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of data) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/** Little-endian fields, as the zip format lays them out: [value, byte width]. */
function record(fields: [number, 2 | 4][], tail: Uint8Array): Uint8Array {
  const out = new Uint8Array(fields.reduce((sum, [, width]) => sum + width, 0) + tail.length);
  const view = new DataView(out.buffer);
  let at = 0;
  for (const [value, width] of fields) {
    if (width === 2) view.setUint16(at, value, true);
    else view.setUint32(at, value, true);
    at += width;
  }
  out.set(tail, at);
  return out;
}

const join = (chunks: Uint8Array[]): Uint8Array => {
  const out = new Uint8Array(chunks.reduce((sum, c) => sum + c.length, 0));
  let at = 0;
  for (const chunk of chunks) {
    out.set(chunk, at);
    at += chunk.length;
  }
  return out;
};

export function zip(parts: [path: string, text: string][]): Uint8Array {
  const encode = (text: string) => new TextEncoder().encode(text);
  const files: Uint8Array[] = [];
  const index: Uint8Array[] = [];
  let offset = 0;
  for (const [path, xml] of parts) {
    const name = encode(path);
    const data = encode(xml);
    // Shared by both headers: version, flags, method (stored), time, date (1 Jan 1980), checksum, sizes.
    const common: [number, 2 | 4][] = [
      [20, 2],
      [0x0800, 2],
      [0, 2],
      [0, 2],
      [0x21, 2],
      [crc32(data), 4],
      [data.length, 4],
      [data.length, 4],
      [name.length, 2],
      [0, 2],
    ];
    const local = record([[0x04034b50, 4], ...common], join([name, data]));
    files.push(local);
    index.push(
      record(
        [[0x02014b50, 4], [20, 2], ...common, [0, 2], [0, 2], [0, 2], [0, 4], [offset, 4]],
        name,
      ),
    );
    offset += local.length;
  }
  const directory = join(index);
  const end = record(
    [
      [0x06054b50, 4],
      [0, 2],
      [0, 2],
      [index.length, 2],
      [index.length, 2],
      [directory.length, 4],
      [offset, 4],
      [0, 2],
    ],
    new Uint8Array(0),
  );
  return join([...files, directory, end]);
}
