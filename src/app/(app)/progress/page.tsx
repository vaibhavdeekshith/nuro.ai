"use client";

import { useState, useEffect, useCallback } from "react";
import { ProgressChart } from "@/components/ui/ProgressChart";

interface ProgressData {
  chartData: {
    insights: Array<{
      date: string;
      brainScore: number;
      memoryScore: number;
      focusScore: number;
    }>;
    dailyLogs: Array<{
      date: string;
      sleepHours: number | null;
      moodLevel: number | null;
      stressLevel: number | null;
      energyLevel: number | null;
    }>;
  };
  testStats: Array<{
    testType: string;
    avgScore: number;
    testCount: number;
    bestScore: number;
  }>;
  summary: {
    currentScore: number | null;
    avgScore: number | null;
    highestScore: number | null;
    lowestScore: number | null;
    streak: number;
    totalTests: number;
    daysTracked: number;
  };
}

export default function ProgressPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [data, setData] = useState<ProgressData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState(30);
  const [showDetails, setShowDetails] = useState(false);

  const fetchProgress = useCallback(async (uid: string, days: number) => {
    try {
      const res = await fetch(`/api/progress?userId=${uid}&days=${days}`);
      const result = await res.json();
      if (result.success) {
        setData(result.data);
      }
    } catch (error) {
      console.error("Failed to fetch progress:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const storedUserId = localStorage.getItem("neuroai_user_id");
    if (storedUserId) {
      setUserId(storedUserId);
      fetchProgress(storedUserId, timeRange);
    } else {
      setUserId("demo");
      // Demo data
      setData({
        chartData: {
          insights: [
            { date: "2026-01-01", brainScore: 70, memoryScore: 68, focusScore: 72 },
            { date: "2026-01-02", brainScore: 72, memoryScore: 70, focusScore: 74 },
            { date: "2026-01-03", brainScore: 74, memoryScore: 72, focusScore: 73 },
            { date: "2026-01-04", brainScore: 73, memoryScore: 74, focusScore: 72 },
            { date: "2026-01-05", brainScore: 76, memoryScore: 75, focusScore: 77 },
            { date: "2026-01-06", brainScore: 75, memoryScore: 76, focusScore: 74 },
            { date: "2026-01-07", brainScore: 78, memoryScore: 77, focusScore: 79 },
          ],
          dailyLogs: [],
        },
        testStats: [
          { testType: "memory_sequence", avgScore: 65, testCount: 12, bestScore: 90 },
          { testType: "reaction_time", avgScore: 72, testCount: 8, bestScore: 85 },
          { testType: "pattern_recognition", avgScore: 58, testCount: 5, bestScore: 80 },
        ],
        summary: {
          currentScore: 78,
          avgScore: 74,
          highestScore: 82,
          lowestScore: 68,
          streak: 5,
          totalTests: 25,
          daysTracked: 14,
        },
      });
      setLoading(false);
    }
  }, [fetchProgress, timeRange]);

  const handleTimeRangeChange = (days: number) => {
    setTimeRange(days);
    if (userId && userId !== "demo") {
      setLoading(true);
      fetchProgress(userId, days);
    }
  };

  const getTestIcon = (testType: string) => {
    switch (testType) {
      case "memory_sequence":
        return "🧠";
      case "reaction_time":
        return "⚡";
      case "pattern_recognition":
        return "🎯";
      default:
        return "🎮";
    }
  };

  const getTestName = (testType: string) => {
    switch (testType) {
      case "memory_sequence":
        return "Memory Sequence";
      case "reaction_time":
        return "Reaction Time";
      case "pattern_recognition":
        return "Pattern Recognition";
      default:
        return testType;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Progress & Analytics</h1>
          <p className="text-slate-500">
            Track your cognitive improvement over time
          </p>
        </div>
        
        {/* Time Range Selector */}
        <div className="flex gap-2 bg-slate-100 p-1 rounded-xl">
          {[7, 14, 30].map((days) => (
            <button
              key={days}
              onClick={() => handleTimeRangeChange(days)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                timeRange === days
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {days}D
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <p className="text-sm text-slate-500 mb-1">Current Score</p>
          <p className="text-3xl font-bold text-indigo-600">
            {data?.summary.currentScore ?? "--"}
          </p>
          <p className="text-xs text-slate-400 mt-1">Today&apos;s brain score</p>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <p className="text-sm text-slate-500 mb-1">Average</p>
          <p className="text-3xl font-bold text-purple-600">
            {data?.summary.avgScore ?? "--"}
          </p>
          <p className="text-xs text-slate-400 mt-1">Last {timeRange} days</p>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <p className="text-sm text-slate-500 mb-1">Best Score</p>
          <p className="text-3xl font-bold text-green-600">
            {data?.summary.highestScore ?? "--"}
          </p>
          <p className="text-xs text-slate-400 mt-1">Personal best</p>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <p className="text-sm text-slate-500 mb-1">Streak</p>
          <p className="text-3xl font-bold text-amber-600">
            {data?.summary.streak ?? 0}
            <span className="text-lg ml-1">🔥</span>
          </p>
          <p className="text-xs text-slate-400 mt-1">Days active</p>
        </div>
      </div>

      {/* Main Chart */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-800">Brain Score Trend</h3>
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
          >
            {showDetails ? "Hide Details" : "Show Details"}
          </button>
        </div>
        
        {data?.chartData.insights && data.chartData.insights.length > 0 ? (
          <ProgressChart
            data={data.chartData.insights}
            showMemory={showDetails}
            showFocus={showDetails}
            height={300}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-[300px] text-center">
            <div className="text-5xl mb-4">📊</div>
            <p className="text-slate-600 font-medium">No data yet</p>
            <p className="text-sm text-slate-400 mt-1">
              Complete daily logs and brain games to see your progress
            </p>
          </div>
        )}
        
        {showDetails && (
          <div className="flex justify-center gap-6 mt-4 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-indigo-500" />
              <span className="text-sm text-slate-600">Brain Score</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-purple-500" />
              <span className="text-sm text-slate-600">Memory</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-cyan-500" />
              <span className="text-sm text-slate-600">Focus</span>
            </div>
          </div>
        )}
      </div>

      {/* Test Performance */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Test Stats */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            Game Performance
          </h3>
          {data?.testStats && data.testStats.length > 0 ? (
            <div className="space-y-4">
              {data.testStats.map((stat) => (
                <div key={stat.testType} className="p-4 bg-slate-50 rounded-xl">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{getTestIcon(stat.testType)}</span>
                      <div>
                        <p className="font-medium text-slate-800">
                          {getTestName(stat.testType)}
                        </p>
                        <p className="text-xs text-slate-500">
                          {stat.testCount} games played
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-indigo-600">
                        {stat.avgScore}
                      </p>
                      <p className="text-xs text-slate-500">avg score</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                        style={{ width: `${Math.min(100, stat.avgScore)}%` }}
                      />
                    </div>
                    <span className="text-xs text-slate-500 w-12 text-right">
                      Best: {stat.bestScore}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-4xl mb-3">🎮</div>
              <p className="text-slate-500">No games played yet</p>
              <p className="text-sm text-slate-400 mt-1">
                Play brain games to track your performance
              </p>
            </div>
          )}
        </div>

        {/* Activity Summary */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            Activity Summary
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-indigo-50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-slate-800">Days Tracked</p>
                  <p className="text-sm text-slate-500">Daily logs completed</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-indigo-600">
                {data?.summary.daysTracked ?? 0}
              </p>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-purple-50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-slate-800">Total Games</p>
                  <p className="text-sm text-slate-500">Brain games completed</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-purple-600">
                {data?.summary.totalTests ?? 0}
              </p>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-amber-50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-slate-800">Improvement</p>
                  <p className="text-sm text-slate-500">From your lowest score</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-amber-600">
                +{(data?.summary.highestScore ?? 0) - (data?.summary.lowestScore ?? 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Encouragement */}
      <div className="mt-8 p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl border border-green-100">
        <div className="flex items-start gap-4">
          <div className="text-4xl">🌟</div>
          <div>
            <h3 className="font-semibold text-slate-800 mb-1">Keep Going!</h3>
            <p className="text-sm text-slate-600">
              Consistent practice is key to cognitive improvement. Research shows that regular brain training, 
              combined with good sleep and stress management, can enhance memory and focus over time.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
