import {
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
export default function ActivityChart({
  days,
}: {
  days: { day: string; runs: number }[];
}) {
  return (
    <ResponsiveContainer
      width="100%"
      height="100%"
      minWidth={0}
      initialDimension={{ width: 480, height: 210 }}
    >
      <AreaChart data={days} margin={{ right: 16, left: 0, top: 6 }}>
        <CartesianGrid
          vertical={false}
          stroke="#343439"
          strokeDasharray="4 4"
        />
        <XAxis
          dataKey="day"
          tickLine={false}
          axisLine={false}
          stroke="#aaaab3"
        />
        <YAxis
          width={28}
          allowDecimals={false}
          stroke="#aaaab3"
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{
            background: "#18181b",
            borderColor: "#52525b",
          }}
        />
        <Area
          type="monotone"
          isAnimationActive={false}
          dataKey="runs"
          stroke="#a78bfa"
          strokeWidth={3}
          fill="#8b5cf6"
          fillOpacity={0.14}
          dot={{ r: 3, fill: "#c4b5fd" }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
