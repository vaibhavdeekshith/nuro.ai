"use client";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  color?: "indigo" | "purple" | "cyan" | "green" | "amber" | "red";
  trend?: "up" | "down" | "stable";
}

const colorClasses = {
  indigo: "from-indigo-500 to-indigo-600 shadow-indigo-200",
  purple: "from-purple-500 to-purple-600 shadow-purple-200",
  cyan: "from-cyan-500 to-cyan-600 shadow-cyan-200",
  green: "from-green-500 to-green-600 shadow-green-200",
  amber: "from-amber-500 to-amber-600 shadow-amber-200",
  red: "from-red-500 to-red-600 shadow-red-200",
};

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  color = "indigo",
  trend,
}: StatCardProps) {
  return (
    <div className="neuro-card bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{value}</p>
          {subtitle && (
            <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
          )}
        </div>
        <div
          className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colorClasses[color]} shadow-lg flex items-center justify-center text-white`}
        >
          {icon}
        </div>
      </div>
      {trend && (
        <div className="mt-3 flex items-center gap-1">
          {trend === "up" && (
            <>
              <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
              <span className="text-xs text-green-600">Improving</span>
            </>
          )}
          {trend === "down" && (
            <>
              <svg className="w-4 h-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
              <span className="text-xs text-red-600">Declining</span>
            </>
          )}
          {trend === "stable" && (
            <span className="text-xs text-slate-400">Stable</span>
          )}
        </div>
      )}
    </div>
  );
}
