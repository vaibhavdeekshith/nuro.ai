"use client";

import { useEffect, useState, useCallback } from "react";
import { format } from "date-fns";
import { BrainScoreCircle } from "@/components/ui/BrainScoreCircle";
import { StatCard } from "@/components/ui/StatCard";
import { InsightCard } from "@/components/ui/InsightCard";
import { ProgressChart } from "@/components/ui/ProgressChart";
import Link from "next/link";

interface DashboardData {
  user: {
    id: string;
    name: string;
    baselineMemoryScore: number;
    baselineFocusScore: number;
    baselineProblemSolvingScore: number;
  } | null;
  insight: {
    focusScore: number;
    memoryScore: number;
    overallBrainScore: number;
    suggestedActivity: string;
    message: string;
    factors: {
      sleepImpact: number;
      stressImpact: number;
      activityImpact: number;
    };
    trend: "up" | "down" | "stable";
    changePercent: number;
  };
  recentProgress: Array<{
    date: string;
    brainScore: number;
    memoryScore: number;
    focusScore: number;
  }>;
  todayLog: {
    sleepHours: number;
    moodLevel: number;
    stressLevel: number;
  } | null;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>("");

  const fetchDashboardData = useCallback(async (uid: string) => {
    try {
      // Fetch user profile
      const userRes = await fetch(`/api/users?email=demo`);
      
      // Fetch insights
      const insightRes = await fetch(`/api/insights?userId=${uid}`);
      const insightData = await insightRes.json();

      // Fetch progress
      const progressRes = await fetch(`/api/progress?userId=${uid}&days=7`);
      const progressData = await progressRes.json();

      // Fetch today's log
      const today = format(new Date(), "yyyy-MM-dd");
      const logsRes = await fetch(`/api/daily-logs?userId=${uid}&date=${today}`);
      const logsData = await logsRes.json();

      setData({
        user: {
          id: uid,
          name: userName,
          baselineMemoryScore: 50,
          baselineFocusScore: 50,
          baselineProblemSolvingScore: 50,
        },
        insight: insightData.success ? {
          focusScore: insightData.data.focusScore || 0.65,
          memoryScore: insightData.data.memoryScore || 0.7,
          overallBrainScore: insightData.data.overallBrainScore || 72,
          suggestedActivity: insightData.data.suggestedActivity || "Daily Check-in",
          message: insightData.data.message || "Complete your daily log to get personalized insights!",
          factors: insightData.data.factors || {
            sleepImpact: 0.8,
            stressImpact: 0.7,
            activityImpact: 0.6,
          },
          trend: insightData.data.trend || "stable",
          changePercent: insightData.data.changePercent || 0,
        } : {
          focusScore: 0.65,
          memoryScore: 0.7,
          overallBrainScore: 72,
          suggestedActivity: "Get Started",
          message: "Welcome! Complete your daily log to start receiving personalized insights.",
          factors: {
            sleepImpact: 0.8,
            stressImpact: 0.7,
            activityImpact: 0.6,
          },
          trend: "stable",
          changePercent: 0,
        },
        recentProgress: progressData.success ? progressData.data.chartData.insights : [],
        todayLog: logsData.success && logsData.data.length > 0 ? logsData.data[0] : null,
      });
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  }, [userName]);

  useEffect(() => {
    const storedUserId = localStorage.getItem("neuroai_user_id");
    const storedUserName = localStorage.getItem("neuroai_user_name") || "User";
    
    if (storedUserId) {
      setUserId(storedUserId);
      setUserName(storedUserName);
      fetchDashboardData(storedUserId);
    } else {
      // Demo mode
      setUserId("demo");
      setUserName("Guest");
      setData({
        user: { id: "demo", name: "Guest", baselineMemoryScore: 50, baselineFocusScore: 50, baselineProblemSolvingScore: 50 },
        insight: {
          focusScore: 0.68,
          memoryScore: 0.72,
          overallBrainScore: 75,
          suggestedActivity: "Get Started",
          message: "Welcome to NeuroAI! Sign up to start tracking your cognitive health and receive personalized AI insights.",
          factors: { sleepImpact: 0.8, stressImpact: 0.75, activityImpact: 0.65 },
          trend: "stable",
          changePercent: 0,
        },
        recentProgress: [
          { date: "2026-01-01", brainScore: 70, memoryScore: 68, focusScore: 72 },
          { date: "2026-01-02", brainScore: 72, memoryScore: 70, focusScore: 74 },
          { date: "2026-01-03", brainScore: 74, memoryScore: 72, focusScore: 73 },
          { date: "2026-01-04", brainScore: 73, memoryScore: 74, focusScore: 72 },
          { date: "2026-01-05", brainScore: 76, memoryScore: 75, focusScore: 77 },
          { date: "2026-01-06", brainScore: 75, memoryScore: 76, focusScore: 74 },
          { date: "2026-01-07", brainScore: 78, memoryScore: 77, focusScore: 79 },
        ],
        todayLog: null,
      });
      setLoading(false);
    }
  }, [fetchDashboardData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-500">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-6">
        <p className="text-red-500">Failed to load dashboard data.</p>
      </div>
    );
  }

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">
          {greeting()}, {userName}! 👋
        </h1>
        <p className="text-slate-500">
          {format(new Date(), "EEEE, MMMM d, yyyy")}
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column - Brain Score */}
        <div className="lg:col-span-2 space-y-6">
          {/* Brain Score Card */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <BrainScoreCircle
                score={data.insight.overallBrainScore}
                trend={data.insight.trend}
                changePercent={data.insight.changePercent}
              />
              <div className="flex-1 grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-indigo-50 rounded-xl">
                  <p className="text-sm text-indigo-600 font-medium">Memory</p>
                  <p className="text-2xl font-bold text-indigo-700">
                    {Math.round(data.insight.memoryScore * 100)}%
                  </p>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-xl">
                  <p className="text-sm text-purple-600 font-medium">Focus</p>
                  <p className="text-2xl font-bold text-purple-700">
                    {Math.round(data.insight.focusScore * 100)}%
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              title="Sleep"
              value={data.todayLog?.sleepHours ? `${data.todayLog.sleepHours}h` : "--"}
              subtitle="Last night"
              color="indigo"
              icon={
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              }
            />
            <StatCard
              title="Mood"
              value={data.todayLog?.moodLevel ? ["😢", "😕", "😐", "🙂", "😄"][data.todayLog.moodLevel - 1] : "--"}
              subtitle="Today"
              color="purple"
              icon={
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
            />
            <StatCard
              title="Stress"
              value={data.todayLog?.stressLevel ? `${data.todayLog.stressLevel}/5` : "--"}
              subtitle="Level"
              color="amber"
              icon={
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              }
            />
            <StatCard
              title="Streak"
              value="--"
              subtitle="Days active"
              color="green"
              icon={
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
                </svg>
              }
            />
          </div>

          {/* Progress Chart */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Weekly Progress</h3>
            <ProgressChart
              data={data.recentProgress}
              showMemory
              showFocus
              height={250}
            />
          </div>
        </div>

        {/* Right Column - Insights & Actions */}
        <div className="space-y-6">
          {/* AI Insight Card */}
          <InsightCard
            suggestedActivity={data.insight.suggestedActivity}
            message={data.insight.message}
            factors={data.insight.factors}
          />

          {/* Quick Actions */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <Link
                href="/journal"
                className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:bg-indigo-50 hover:border-indigo-200 transition-all group"
              >
                <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600 group-hover:bg-indigo-500 group-hover:text-white transition-all">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-slate-800">Log Today</p>
                  <p className="text-sm text-slate-500">Track sleep, mood & stress</p>
                </div>
              </Link>

              <Link
                href="/games"
                className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:bg-purple-50 hover:border-purple-200 transition-all group"
              >
                <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center text-purple-600 group-hover:bg-purple-500 group-hover:text-white transition-all">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-slate-800">Play Brain Games</p>
                  <p className="text-sm text-slate-500">Train memory & focus</p>
                </div>
              </Link>

              <Link
                href="/progress"
                className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:bg-cyan-50 hover:border-cyan-200 transition-all group"
              >
                <div className="w-10 h-10 rounded-lg bg-cyan-100 flex items-center justify-center text-cyan-600 group-hover:bg-cyan-500 group-hover:text-white transition-all">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-slate-800">View Progress</p>
                  <p className="text-sm text-slate-500">Detailed analytics</p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
