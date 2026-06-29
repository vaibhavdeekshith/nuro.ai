"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { MemorySequence } from "@/components/games/MemorySequence";
import { ReactionTime } from "@/components/games/ReactionTime";
import { PatternRecognition } from "@/components/games/PatternRecognition";

type GameType = "memory_sequence" | "reaction_time" | "pattern_recognition" | null;

interface GameResult {
  testType: string;
  score: number;
  accuracy?: number;
  reactionTimeMs?: number;
  completedAt: string;
}

export default function GamesPage() {
  const [selectedGame, setSelectedGame] = useState<GameType>(null);
  const [recentResults, setRecentResults] = useState<GameResult[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const userIdRef = useRef<string | null>(null);

  const fetchRecentResults = useCallback(async (uid: string) => {
    try {
      const res = await fetch(`/api/cognitive-tests?userId=${uid}&limit=5`);
      const data = await res.json();
      if (data.success) {
        setRecentResults(data.data);
      }
    } catch (error) {
      console.error("Failed to fetch results:", error);
    }
  }, []);

  useEffect(() => {
    const storedUserId = localStorage.getItem("neuroai_user_id");
    const uid = storedUserId || "demo";
    setUserId(uid);
    userIdRef.current = uid;
    
    // Fetch recent results
    if (storedUserId) {
      fetchRecentResults(storedUserId);
    }
  }, [fetchRecentResults]);

  const saveResult = useCallback(async (
    testType: string, 
    score: number, 
    accuracy?: number, 
    reactionTimeMs?: number, 
    stimuli?: string[], 
    response?: string[]
  ) => {
    const currentUserId = userIdRef.current;
    if (!currentUserId || currentUserId === "demo") return;

    try {
      await fetch("/api/cognitive-tests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUserId,
          testType,
          score,
          accuracy,
          reactionTimeMs,
          stimuli,
          response,
          difficulty: 1,
        }),
      });

      // Refresh results
      fetchRecentResults(currentUserId);

      // Also generate new insight
      await fetch("/api/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUserId }),
      });
    } catch (error) {
      console.error("Failed to save result:", error);
    }
  }, [fetchRecentResults]);

  const handleMemoryComplete = useCallback((score: number, accuracy: number, stimuli: string[], response: string[]) => {
    saveResult("memory_sequence", score, accuracy, undefined, stimuli, response);
    setTimeout(() => setSelectedGame(null), 2000);
  }, [saveResult]);

  const handleReactionComplete = useCallback((avgReactionTime: number, attempts: number[]) => {
    // Convert reaction time to a score (lower is better)
    const score = Math.max(0, Math.round(100 - avgReactionTime / 5));
    saveResult("reaction_time", score, undefined, avgReactionTime);
    setTimeout(() => setSelectedGame(null), 2000);
  }, [saveResult]);

  const handlePatternComplete = useCallback((score: number, accuracy: number) => {
    saveResult("pattern_recognition", score, accuracy);
    setTimeout(() => setSelectedGame(null), 2000);
  }, [saveResult]);

  const games = [
    {
      id: "memory_sequence" as GameType,
      title: "Memory Sequence",
      description: "Remember and repeat sequences of increasing length",
      icon: "🧠",
      color: "from-indigo-500 to-indigo-600",
      bgLight: "bg-indigo-50",
      skills: ["Short-term memory", "Sequence recall", "Attention"],
    },
    {
      id: "reaction_time" as GameType,
      title: "Reaction Time",
      description: "Test your reflexes and response speed",
      icon: "⚡",
      color: "from-amber-500 to-orange-500",
      bgLight: "bg-amber-50",
      skills: ["Processing speed", "Alertness", "Motor control"],
    },
    {
      id: "pattern_recognition" as GameType,
      title: "Pattern Recognition",
      description: "Remember and recreate visual patterns",
      icon: "🎯",
      color: "from-purple-500 to-pink-500",
      bgLight: "bg-purple-50",
      skills: ["Visual memory", "Spatial awareness", "Problem solving"],
    },
  ];

  const getGameIcon = (testType: string) => {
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

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Brain Games</h1>
        <p className="text-slate-500">
          Train your cognitive abilities with scientifically-designed games
        </p>
      </div>

      {selectedGame ? (
        <div className="max-w-lg mx-auto">
          {/* Back button */}
          <button
            onClick={() => setSelectedGame(null)}
            className="flex items-center gap-2 text-slate-500 hover:text-slate-700 mb-6 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to games
          </button>

          {/* Game component */}
          {selectedGame === "memory_sequence" && (
            <MemorySequence onComplete={handleMemoryComplete} />
          )}
          {selectedGame === "reaction_time" && (
            <ReactionTime onComplete={handleReactionComplete} />
          )}
          {selectedGame === "pattern_recognition" && (
            <PatternRecognition onComplete={handlePatternComplete} />
          )}
        </div>
      ) : (
        <>
          {/* Games Grid */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {games.map((game) => (
              <button
                key={game.id}
                onClick={() => setSelectedGame(game.id)}
                className="neuro-card bg-white rounded-2xl p-6 shadow-sm border border-slate-100 text-left hover:border-indigo-200 transition-all"
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${game.color} flex items-center justify-center text-2xl mb-4 shadow-lg`}>
                  {game.icon}
                </div>
                <h3 className="text-lg font-semibold text-slate-800 mb-2">
                  {game.title}
                </h3>
                <p className="text-sm text-slate-500 mb-4">{game.description}</p>
                <div className="flex flex-wrap gap-2">
                  {game.skills.map((skill) => (
                    <span
                      key={skill}
                      className={`text-xs px-2 py-1 rounded-full ${game.bgLight} text-slate-600`}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </button>
            ))}
          </div>

          {/* Recent Results */}
          {recentResults.length > 0 && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h3 className="text-lg font-semibold text-slate-800 mb-4">
                Recent Results
              </h3>
              <div className="space-y-3">
                {recentResults.map((result, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-xl"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{getGameIcon(result.testType)}</span>
                      <div>
                        <p className="font-medium text-slate-800 capitalize">
                          {result.testType.replace("_", " ")}
                        </p>
                        <p className="text-xs text-slate-500">
                          {formatDate(result.completedAt)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg text-indigo-600">
                        {result.score}
                      </p>
                      {result.accuracy !== undefined && result.accuracy !== null && (
                        <p className="text-xs text-slate-500">
                          {Math.round(result.accuracy * 100)}% accuracy
                        </p>
                      )}
                      {result.reactionTimeMs && (
                        <p className="text-xs text-slate-500">
                          {result.reactionTimeMs}ms avg
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tips Section */}
          <div className="mt-8 p-6 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl border border-indigo-100">
            <h3 className="text-lg font-semibold text-slate-800 mb-3">
              💡 Tips for Better Performance
            </h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <svg className="w-5 h-5 text-indigo-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Play games when you&apos;re well-rested for best results</span>
              </li>
              <li className="flex items-start gap-2">
                <svg className="w-5 h-5 text-indigo-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Consistent daily practice improves cognitive abilities over time</span>
              </li>
              <li className="flex items-start gap-2">
                <svg className="w-5 h-5 text-indigo-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Minimize distractions during gameplay for accurate measurements</span>
              </li>
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
