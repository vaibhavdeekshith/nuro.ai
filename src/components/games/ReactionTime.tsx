"use client";

import { useState, useEffect, useCallback, useRef } from "react";

interface ReactionTimeProps {
  onComplete: (avgReactionTime: number, attempts: number[]) => void;
}

const NUM_ROUNDS = 5;
const MIN_DELAY = 2000;
const MAX_DELAY = 5000;

export function ReactionTime({ onComplete }: ReactionTimeProps) {
  const [phase, setPhase] = useState<"ready" | "waiting" | "go" | "clicked" | "result" | "early">("ready");
  const [round, setRound] = useState(0);
  const [attempts, setAttempts] = useState<number[]>([]);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [reactionTime, setReactionTime] = useState<number | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // Use refs for callback access to current state
  const roundRef = useRef(round);
  const attemptsRef = useRef(attempts);
  const onCompleteRef = useRef(onComplete);
  
  useEffect(() => {
    roundRef.current = round;
  }, [round]);
  
  useEffect(() => {
    attemptsRef.current = attempts;
  }, [attempts]);
  
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const startRound = useCallback(() => {
    setPhase("waiting");
    setReactionTime(null);
    
    const delay = MIN_DELAY + Math.random() * (MAX_DELAY - MIN_DELAY);
    timeoutRef.current = setTimeout(() => {
      setPhase("go");
      setStartTime(Date.now());
    }, delay);
  }, []);

  const finishGame = useCallback((finalAttempts: number[]) => {
    setPhase("result");
    if (finalAttempts.length > 0) {
      const avgTime = Math.round(finalAttempts.reduce((a, b) => a + b, 0) / finalAttempts.length);
      setTimeout(() => {
        onCompleteRef.current(avgTime, finalAttempts);
      }, 2000);
    }
  }, []);

  const handleClick = useCallback(() => {
    if (phase === "waiting") {
      // Clicked too early
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      setPhase("early");
      
      setTimeout(() => {
        const currentRound = roundRef.current;
        if (currentRound < NUM_ROUNDS - 1) {
          setRound(currentRound + 1);
          startRound();
        } else {
          finishGame(attemptsRef.current);
        }
      }, 1500);
    } else if (phase === "go" && startTime) {
      const rt = Date.now() - startTime;
      setReactionTime(rt);
      
      const newAttempts = [...attemptsRef.current, rt];
      setAttempts(newAttempts);
      setPhase("clicked");
      
      setTimeout(() => {
        const currentRound = roundRef.current;
        if (currentRound < NUM_ROUNDS - 1) {
          setRound(currentRound + 1);
          startRound();
        } else {
          finishGame(newAttempts);
        }
      }, 1500);
    }
  }, [phase, startTime, startRound, finishGame]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const getAverageTime = () => {
    if (attempts.length === 0) return 0;
    return Math.round(attempts.reduce((a, b) => a + b, 0) / attempts.length);
  };

  const getBestTime = () => {
    if (attempts.length === 0) return 0;
    return Math.min(...attempts);
  };

  const getBackgroundColor = () => {
    switch (phase) {
      case "waiting":
        return "bg-red-500";
      case "go":
        return "bg-green-500";
      case "clicked":
        return "bg-blue-500";
      case "early":
        return "bg-amber-500";
      default:
        return "bg-slate-100";
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
      <div className="text-center mb-6">
        <h3 className="text-xl font-bold text-slate-800">Reaction Time</h3>
        <p className="text-slate-500 text-sm mt-1">
          Click as fast as you can when the screen turns green
        </p>
      </div>

      {/* Stats */}
      <div className="flex justify-between items-center mb-6 px-4">
        <div className="text-center">
          <p className="text-sm text-slate-500">Round</p>
          <p className="text-2xl font-bold text-indigo-600">{round + 1}/{NUM_ROUNDS}</p>
        </div>
        <div className="text-center">
          <p className="text-sm text-slate-500">Best</p>
          <p className="text-2xl font-bold text-green-600">
            {getBestTime() ? `${getBestTime()}ms` : "-"}
          </p>
        </div>
        <div className="text-center">
          <p className="text-sm text-slate-500">Average</p>
          <p className="text-2xl font-bold text-cyan-600">
            {getAverageTime() ? `${getAverageTime()}ms` : "-"}
          </p>
        </div>
      </div>

      {/* Game area */}
      <div
        onClick={phase === "waiting" || phase === "go" ? handleClick : undefined}
        className={`min-h-[250px] rounded-xl flex items-center justify-center cursor-pointer transition-all duration-200 ${getBackgroundColor()}`}
      >
        {phase === "ready" && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              startRound();
            }}
            className="neuro-btn px-8 py-4 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl font-semibold text-lg shadow-lg shadow-indigo-200"
          >
            Start Test
          </button>
        )}

        {phase === "waiting" && (
          <div className="text-center text-white">
            <p className="text-2xl font-bold">Wait for green...</p>
            <p className="text-lg opacity-80 mt-2">Don&apos;t click yet!</p>
          </div>
        )}

        {phase === "go" && (
          <div className="text-center text-white animate-scale-in">
            <p className="text-4xl font-bold">CLICK NOW!</p>
          </div>
        )}

        {phase === "clicked" && reactionTime && (
          <div className="text-center text-white animate-scale-in">
            <p className="text-5xl font-bold">{reactionTime}ms</p>
            <p className="text-lg opacity-80 mt-2">
              {reactionTime < 200 ? "🔥 Lightning fast!" : 
               reactionTime < 300 ? "⚡ Great!" :
               reactionTime < 400 ? "👍 Good" : "Keep practicing"}
            </p>
          </div>
        )}

        {phase === "early" && (
          <div className="text-center text-white animate-scale-in">
            <p className="text-2xl font-bold">Too early! 😅</p>
            <p className="text-lg opacity-80 mt-2">Wait for the green screen</p>
          </div>
        )}

        {phase === "result" && (
          <div className="text-center animate-scale-in">
            <div className="text-5xl mb-4">
              {getAverageTime() < 250 ? "🏆" : getAverageTime() < 350 ? "⭐" : "💪"}
            </div>
            <h4 className="text-xl font-bold text-slate-800 mb-2">Test Complete!</h4>
            <p className="text-slate-600">
              Average: <span className="font-bold text-indigo-600">{getAverageTime()}ms</span>
            </p>
            <p className="text-slate-500 text-sm mt-1">
              Best: {getBestTime()}ms
            </p>
          </div>
        )}
      </div>

      {/* Progress dots */}
      {phase !== "ready" && phase !== "result" && (
        <div className="flex justify-center gap-2 mt-4">
          {Array.from({ length: NUM_ROUNDS }).map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full ${
                i < round ? "bg-indigo-500" : 
                i === round ? "bg-indigo-300" : "bg-slate-200"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
