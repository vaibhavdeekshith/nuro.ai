"use client";

interface InsightCardProps {
  suggestedActivity: string;
  message: string;
  factors: {
    sleepImpact: number;
    stressImpact: number;
    activityImpact: number;
  };
}

export function InsightCard({ suggestedActivity, message, factors }: InsightCardProps) {
  const getImpactColor = (impact: number) => {
    if (impact >= 0.8) return "bg-green-500";
    if (impact >= 0.6) return "bg-indigo-500";
    if (impact >= 0.4) return "bg-amber-500";
    return "bg-red-500";
  };

  const getImpactLabel = (impact: number) => {
    if (impact >= 0.8) return "Excellent";
    if (impact >= 0.6) return "Good";
    if (impact >= 0.4) return "Fair";
    return "Needs attention";
  };

  const getActivityIcon = () => {
    switch (suggestedActivity) {
      case "Sleep Optimization":
        return (
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
        );
      case "Stress Management":
        return (
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        );
      case "Physical Activity":
        return (
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        );
      case "Focus Training":
        return (
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
        );
      case "Memory Exercise":
        return (
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        );
      default:
        return (
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 p-4">
        <div className="flex items-center gap-3 text-white">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
            {getActivityIcon()}
          </div>
          <div>
            <p className="text-sm font-medium text-white/80">AI Recommendation</p>
            <p className="font-semibold">{suggestedActivity}</p>
          </div>
        </div>
      </div>

      {/* Message */}
      <div className="p-4 border-b border-slate-100">
        <p className="text-slate-600 leading-relaxed">{message}</p>
      </div>

      {/* Impact Factors */}
      <div className="p-4">
        <p className="text-sm font-medium text-slate-500 mb-3">Impact Factors</p>
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-slate-600">Sleep Quality</span>
              <span className="text-slate-500">{getImpactLabel(factors.sleepImpact)}</span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full ${getImpactColor(factors.sleepImpact)} transition-all duration-500`}
                style={{ width: `${factors.sleepImpact * 100}%` }}
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-slate-600">Stress Level</span>
              <span className="text-slate-500">{getImpactLabel(factors.stressImpact)}</span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full ${getImpactColor(factors.stressImpact)} transition-all duration-500`}
                style={{ width: `${factors.stressImpact * 100}%` }}
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-slate-600">Activity Level</span>
              <span className="text-slate-500">{getImpactLabel(factors.activityImpact)}</span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full ${getImpactColor(factors.activityImpact)} transition-all duration-500`}
                style={{ width: `${factors.activityImpact * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
