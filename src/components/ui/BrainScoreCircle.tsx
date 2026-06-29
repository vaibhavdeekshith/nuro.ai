"use client";

import { useEffect, useState } from "react";

interface BrainScoreCircleProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  trend?: "up" | "down" | "stable";
  changePercent?: number;
}

export function BrainScoreCircle({
  score,
  size = 180,
  strokeWidth = 12,
  trend = "stable",
  changePercent = 0,
}: BrainScoreCircleProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (animatedScore / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedScore(score);
    }, 100);
    return () => clearTimeout(timer);
  }, [score]);

  const getScoreColor = (s: number) => {
    if (s >= 80) return "#10b981"; // Green
    if (s >= 60) return "#6366f1"; // Indigo
    if (s >= 40) return "#f59e0b"; // Amber
    return "#ef4444"; // Red
  };

  const getTrendIcon = () => {
    if (trend === "up") {
      return (
        <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
        </svg>
      );
    }
    if (trend === "down") {
      return (
        <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      );
    }
    return (
      <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14" />
      </svg>
    );
  };

  return (
    <div className="brain-score-circle flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth={strokeWidth}
          />
          {/* Progress circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={getScoreColor(animatedScore)}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="progress-ring transition-all duration-1000 ease-out"
            style={{
              filter: `drop-shadow(0 0 6px ${getScoreColor(animatedScore)}40)`,
            }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-bold text-slate-800">
            {Math.round(animatedScore)}
          </span>
          <span className="text-sm text-slate-500 font-medium">Brain Score</span>
        </div>
      </div>
      {changePercent > 0 && (
        <div className="flex items-center gap-1 mt-3 text-sm">
          {getTrendIcon()}
          <span className={trend === "up" ? "text-green-600" : trend === "down" ? "text-red-600" : "text-slate-500"}>
            {changePercent}% {trend === "stable" ? "stable" : trend === "up" ? "improvement" : "decrease"}
          </span>
        </div>
      )}
    </div>
  );
}
