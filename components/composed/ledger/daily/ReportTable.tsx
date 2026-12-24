interface ReportTableProps {
  name: string;
  head: string[];
  rows: (string | number)[][];
}

export function ReportTable({ name, head, rows }: ReportTableProps) {
  return (
    <table className="t2 rpt" aria-label={name}>
      <thead>
        <tr>
          {head.map((title) => (
            <th key={title} scope="col">
              {title}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={String(row[0])}>
            {row.map((cell, index) => (
              <td key={head[index]}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
