"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";

interface ProgressChartProps {
  data: Array<{
    date: string;
    brainScore: number;
    memoryScore?: number;
    focusScore?: number;
  }>;
  showMemory?: boolean;
  showFocus?: boolean;
  height?: number;
}

export function ProgressChart({
  data,
  showMemory = false,
  showFocus = false,
  height = 300,
}: ProgressChartProps) {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ color: string; name: string; value: number }>; label?: string }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-slate-100">
          <p className="text-sm font-medium text-slate-600 mb-2">
            {formatDate(label || "")}
          </p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: <span className="font-semibold">{entry.value}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-slate-50 rounded-xl">
        <p className="text-slate-400">No data available yet</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="brainGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="memoryGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="focusGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
        <XAxis
          dataKey="date"
          tickFormatter={formatDate}
          tick={{ fontSize: 12, fill: "#64748b" }}
          axisLine={{ stroke: "#e2e8f0" }}
          tickLine={false}
        />
        <YAxis
          domain={[0, 100]}
          tick={{ fontSize: 12, fill: "#64748b" }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone"
          dataKey="brainScore"
          name="Brain Score"
          stroke="#6366f1"
          strokeWidth={2}
          fill="url(#brainGradient)"
          dot={false}
          activeDot={{ r: 4, fill: "#6366f1" }}
        />
        {showMemory && (
          <Area
            type="monotone"
            dataKey="memoryScore"
            name="Memory"
            stroke="#8b5cf6"
            strokeWidth={2}
            fill="url(#memoryGradient)"
            dot={false}
            activeDot={{ r: 4, fill: "#8b5cf6" }}
          />
        )}
        {showFocus && (
          <Area
            type="monotone"
            dataKey="focusScore"
            name="Focus"
            stroke="#06b6d4"
            strokeWidth={2}
            fill="url(#focusGradient)"
            dot={false}
            activeDot={{ r: 4, fill: "#06b6d4" }}
          />
        )}
      </AreaChart>
    </ResponsiveContainer>
  );
}
