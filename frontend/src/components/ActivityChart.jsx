import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-[#2c342d] bg-[#141815] px-3 py-2 text-xs shadow-xl">
      <p className="font-semibold text-[#f3f5f2] mb-1">
        {label} {item.date ? `· ${item.date}` : ''}
      </p>
      <p className="text-[#bef264]">
        Workouts: <span className="font-semibold">{item.workouts}</span>
      </p>
      <p className="text-[#a3aca5]">
        Exercises: <span className="font-semibold">{item.exercises}</span>
      </p>
    </div>
  );
}

export function ActivityChart({ data = [], metric = 'exercises', height = 220 }) {
  const hasAnyActivity = data.some((d) => (d[metric] || 0) > 0);

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e241f" vertical={false} />
          <XAxis
            dataKey="day"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#8d968f', fontSize: 12 }}
          />
          <YAxis
            allowDecimals={false}
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#6d766f', fontSize: 11 }}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(163,230,53,0.06)' }} />
          <Bar dataKey={metric} radius={[6, 6, 0, 0]} maxBarSize={38}>
            {data.map((entry) => (
              <Cell
                key={entry.day}
                fill={
                  (entry[metric] || 0) > 0
                    ? '#a3e635'
                    : hasAnyActivity
                      ? '#222823'
                      : '#1c211d'
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
