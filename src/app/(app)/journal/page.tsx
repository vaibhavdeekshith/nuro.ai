"use client";

import { useState, useEffect, useCallback } from "react";
import { format, subDays } from "date-fns";
import { DailyLogForm } from "@/components/DailyLogForm";

interface DailyLog {
  id: string;
  date: string;
  sleepHours: number | null;
  moodLevel: number | null;
  stressLevel: number | null;
  energyLevel: number | null;
  notes: string | null;
  createdAt: string;
}

const moodEmojis = ["😢", "😕", "😐", "🙂", "😄"];
const stressColors = ["bg-green-400", "bg-green-300", "bg-yellow-400", "bg-orange-400", "bg-red-400"];

export default function JournalPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [recentLogs, setRecentLogs] = useState<DailyLog[]>([]);
  const [todayLog, setTodayLog] = useState<DailyLog | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchLogs = useCallback(async (uid: string) => {
    try {
      const res = await fetch(`/api/daily-logs?userId=${uid}&limit=7`);
      const data = await res.json();
      if (data.success) {
        setRecentLogs(data.data);
        const today = format(new Date(), "yyyy-MM-dd");
        const todaysEntry = data.data.find((log: DailyLog) => log.date === today);
        setTodayLog(todaysEntry || null);
      }
    } catch (error) {
      console.error("Failed to fetch logs:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const storedUserId = localStorage.getItem("neuroai_user_id");
    if (storedUserId) {
      setUserId(storedUserId);
      fetchLogs(storedUserId);
    } else {
      setUserId("demo");
      setLoading(false);
    }
  }, [fetchLogs]);

  const handleSubmit = async (data: {
    sleepHours: number;
    moodLevel: number;
    stressLevel: number;
    energyLevel: number;
    notes: string;
  }) => {
    if (!userId || userId === "demo") {
      alert("Please sign up to save your daily logs!");
      return;
    }

    const today = format(new Date(), "yyyy-MM-dd");
    
    const response = await fetch("/api/daily-logs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        date: today,
        ...data,
      }),
    });

    const result = await response.json();
    
    if (result.success) {
      fetchLogs(userId);
    } else {
      throw new Error(result.error || "Failed to save log");
    }
  };

  const formatDateDisplay = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = subDays(today, 1);
    
    if (dateStr === format(today, "yyyy-MM-dd")) {
      return "Today";
    } else if (dateStr === format(yesterday, "yyyy-MM-dd")) {
      return "Yesterday";
    }
    return format(date, "EEE, MMM d");
  };

  // Calculate weekly averages
  const weeklyStats = {
    avgSleep: recentLogs.length > 0
      ? (recentLogs.reduce((sum, log) => sum + (log.sleepHours || 0), 0) / recentLogs.filter(l => l.sleepHours).length).toFixed(1)
      : "--",
    avgMood: recentLogs.length > 0
      ? (recentLogs.reduce((sum, log) => sum + (log.moodLevel || 0), 0) / recentLogs.filter(l => l.moodLevel).length).toFixed(1)
      : "--",
    avgStress: recentLogs.length > 0
      ? (recentLogs.reduce((sum, log) => sum + (log.stressLevel || 0), 0) / recentLogs.filter(l => l.stressLevel).length).toFixed(1)
      : "--",
    daysLogged: recentLogs.length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Daily Journal</h1>
        <p className="text-slate-500">
          Track your daily wellness to improve cognitive insights
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left Column - Form */}
        <div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <DailyLogForm
              userId={userId || "demo"}
              onSubmit={handleSubmit}
              initialData={todayLog ? {
                sleepHours: todayLog.sleepHours || undefined,
                moodLevel: todayLog.moodLevel || undefined,
                stressLevel: todayLog.stressLevel || undefined,
                energyLevel: todayLog.energyLevel || undefined,
                notes: todayLog.notes || undefined,
              } : undefined}
            />
          </div>
        </div>

        {/* Right Column - History & Stats */}
        <div className="space-y-6">
          {/* Weekly Summary */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">
              Weekly Summary
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-indigo-50 rounded-xl">
                <p className="text-sm text-indigo-600 font-medium">Avg Sleep</p>
                <p className="text-2xl font-bold text-indigo-700">
                  {weeklyStats.avgSleep}h
                </p>
              </div>
              <div className="p-4 bg-purple-50 rounded-xl">
                <p className="text-sm text-purple-600 font-medium">Avg Mood</p>
                <p className="text-2xl font-bold text-purple-700">
                  {weeklyStats.avgMood}/5
                </p>
              </div>
              <div className="p-4 bg-amber-50 rounded-xl">
                <p className="text-sm text-amber-600 font-medium">Avg Stress</p>
                <p className="text-2xl font-bold text-amber-700">
                  {weeklyStats.avgStress}/5
                </p>
              </div>
              <div className="p-4 bg-green-50 rounded-xl">
                <p className="text-sm text-green-600 font-medium">Days Logged</p>
                <p className="text-2xl font-bold text-green-700">
                  {weeklyStats.daysLogged}
                </p>
              </div>
            </div>
          </div>

          {/* Recent Entries */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">
              Recent Entries
            </h3>
            {recentLogs.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-3">📝</div>
                <p className="text-slate-500">No entries yet</p>
                <p className="text-sm text-slate-400">
                  Start logging to track your patterns
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentLogs.slice(0, 5).map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-xl"
                  >
                    <div>
                      <p className="font-medium text-slate-800">
                        {formatDateDisplay(log.date)}
                      </p>
                      {log.notes && (
                        <p className="text-xs text-slate-500 truncate max-w-[150px]">
                          {log.notes}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-center">
                        <p className="text-xs text-slate-400">Sleep</p>
                        <p className="font-semibold text-indigo-600">
                          {log.sleepHours || "--"}h
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-slate-400">Mood</p>
                        <p className="text-lg">
                          {log.moodLevel ? moodEmojis[log.moodLevel - 1] : "--"}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-slate-400">Stress</p>
                        <div
                          className={`w-6 h-6 rounded-full ${
                            log.stressLevel ? stressColors[log.stressLevel - 1] : "bg-slate-200"
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Insights */}
          <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white">
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              Why Log Daily?
            </h3>
            <p className="text-sm text-white/80 leading-relaxed">
              Regular tracking helps our AI understand your unique patterns. The more data you provide, 
              the more accurate and personalized your cognitive insights become.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
