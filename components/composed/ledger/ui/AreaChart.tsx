interface AreaChartProps {
  values: number[];
  width?: number;
  height?: number;
  from?: string;
  to?: string;
}

export function AreaChart({
  values,
  width = 300,
  height = 110,
  from = "Aug",
  to = "Jan",
}: AreaChartProps) {
  const top = Math.max(...values);
  const last = values.length - 1;
  const x = (index: number) => 8 + ((width - 46) * index) / last;
  const y = (value: number) => height - 22 - ((height - 44) * value) / top;
  const line = values.map((value, index) => `${x(index)} ${y(value)}`).join("L");
  const first = values[0] ?? 0;
  const end = values[last] ?? 0;
  return (
    <svg
      className="arc"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`From ${first} to ${end}`}
    >
      <path className="arc-fill" d={`M${line}L${x(last)} ${height - 22}L8 ${height - 22}Z`} />
      <path className="arc-line" d={`M${line}`} />
      <circle className="arc-dot" cx={x(last)} cy={y(end)} r="5" />
      <text x={x(last) + 10} y={y(end) + 5} className="tb">
        {end}
      </text>
      <text x="8" y={y(first) - 9} className="tb">
        {first}
      </text>
      <text x="8" y={height - 4}>
        {from}
      </text>
      <text x={x(last) - 12} y={height - 4}>
        {to}
      </text>
    </svg>
  );
}
