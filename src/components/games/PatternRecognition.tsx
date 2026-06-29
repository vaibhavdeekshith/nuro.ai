"use client";

import { useState, useCallback, useRef, useEffect } from "react";

interface PatternRecognitionProps {
  onComplete: (score: number, accuracy: number) => void;
}

const GRID_SIZE = 4;
const SHOW_TIME = 2000;
const LEVELS = [3, 4, 5, 6, 7, 8]; // Number of cells to highlight
const MAX_ROUNDS = 3; // Maximum rounds before game ends

export function PatternRecognition({ onComplete }: PatternRecognitionProps) {
  const [phase, setPhase] = useState<"ready" | "show" | "input" | "feedback" | "result">("ready");
  const [level, setLevel] = useState(0);
  const [pattern, setPattern] = useState<Set<number>>(new Set());
  const [userPattern, setUserPattern] = useState<Set<number>>(new Set());
  const [score, setScore] = useState(0);
  const [roundsPlayed, setRoundsPlayed] = useState(0);
  const [correctRounds, setCorrectRounds] = useState(0);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  
  // Refs for accessing current state in callbacks
  const gameStateRef = useRef({
    level: 0,
    score: 0,
    roundsPlayed: 0,
    correctRounds: 0,
  });
  
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  
  useEffect(() => {
    gameStateRef.current = {
      level,
      score,
      roundsPlayed,
      correctRounds,
    };
  }, [level, score, roundsPlayed, correctRounds]);

  const generatePattern = useCallback((count: number) => {
    const cells = new Set<number>();
    const totalCells = GRID_SIZE * GRID_SIZE;
    while (cells.size < count) {
      cells.add(Math.floor(Math.random() * totalCells));
    }
    return cells;
  }, []);

  const startLevel = useCallback((levelNum: number) => {
    const patternSize = LEVELS[levelNum] || LEVELS[LEVELS.length - 1];
    const newPattern = generatePattern(patternSize);
    setPattern(newPattern);
    setUserPattern(new Set());
    setIsCorrect(null);
    setPhase("show");

    // Hide pattern after SHOW_TIME
    setTimeout(() => {
      setPhase("input");
    }, SHOW_TIME);
  }, [generatePattern]);

  const handleCellClick = (cellIndex: number) => {
    if (phase !== "input") return;

    setUserPattern(prev => {
      const newUserPattern = new Set(prev);
      if (newUserPattern.has(cellIndex)) {
        newUserPattern.delete(cellIndex);
      } else {
        newUserPattern.add(cellIndex);
      }
      return newUserPattern;
    });
  };

  const checkAnswer = useCallback(() => {
    const patternArray = Array.from(pattern);
    
    const correct = 
      patternArray.length === userPattern.size &&
      patternArray.every(cell => userPattern.has(cell));

    setIsCorrect(correct);
    setRoundsPlayed(prev => prev + 1);
    
    let newScore = gameStateRef.current.score;
    let newCorrectRounds = gameStateRef.current.correctRounds;
    
    if (correct) {
      newCorrectRounds = gameStateRef.current.correctRounds + 1;
      newScore = gameStateRef.current.score + (gameStateRef.current.level + 1) * 10;
      setCorrectRounds(newCorrectRounds);
      setScore(newScore);
    }

    setPhase("feedback");

    setTimeout(() => {
      const state = gameStateRef.current;
      const nextRound = state.roundsPlayed + 1;
      
      if (nextRound >= MAX_ROUNDS) {
        // Game over after max rounds
        setPhase("result");
        const finalScore = correct ? newScore : state.score;
        const accuracy = newCorrectRounds / nextRound;
        setTimeout(() => {
          onCompleteRef.current(finalScore, accuracy);
        }, 2000);
      } else if (correct && state.level < LEVELS.length - 1) {
        // Level up on success
        const nextLevel = state.level + 1;
        setLevel(nextLevel);
        startLevel(nextLevel);
      } else {
        // Replay same level
        startLevel(state.level);
      }
    }, 1500);
  }, [pattern, userPattern, startLevel]);

  const startGame = useCallback(() => {
    setLevel(0);
    setScore(0);
    setRoundsPlayed(0);
    setCorrectRounds(0);
    setUserPattern(new Set());
    gameStateRef.current = {
      level: 0,
      score: 0,
      roundsPlayed: 0,
      correctRounds: 0,
    };
    startLevel(0);
  }, [startLevel]);

  const renderGrid = () => {
    const cells = [];
    for (let i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
      const isInPattern = pattern.has(i);
      const isSelected = userPattern.has(i);
      const showPattern = phase === "show" || phase === "feedback";

      let cellClass = "game-cell w-14 h-14 md:w-16 md:h-16 rounded-lg border-2 transition-all cursor-pointer ";
      
      if (phase === "feedback") {
        if (isInPattern && isSelected) {
          cellClass += "bg-green-500 border-green-600"; // Correct
        } else if (isInPattern && !isSelected) {
          cellClass += "bg-red-300 border-red-400"; // Missed
        } else if (!isInPattern && isSelected) {
          cellClass += "bg-red-500 border-red-600"; // Wrong
        } else {
          cellClass += "bg-slate-100 border-slate-200";
        }
      } else if (showPattern && isInPattern) {
        cellClass += "bg-indigo-500 border-indigo-600";
      } else if (isSelected) {
        cellClass += "bg-purple-500 border-purple-600";
      } else {
        cellClass += "bg-slate-100 border-slate-200 hover:bg-slate-200";
      }

      cells.push(
        <button
          key={i}
          onClick={() => handleCellClick(i)}
          disabled={phase !== "input"}
          className={cellClass}
        />
      );
    }
    return cells;
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
      <div className="text-center mb-6">
        <h3 className="text-xl font-bold text-slate-800">Pattern Recognition</h3>
        <p className="text-slate-500 text-sm mt-1">
          Remember and recreate the pattern
        </p>
      </div>

      {/* Stats */}
      <div className="flex justify-between items-center mb-6 px-4">
        <div className="text-center">
          <p className="text-sm text-slate-500">Level</p>
          <p className="text-2xl font-bold text-indigo-600">{level + 1}</p>
        </div>
        <div className="text-center">
          <p className="text-sm text-slate-500">Score</p>
          <p className="text-2xl font-bold text-purple-600">{score}</p>
        </div>
        <div className="text-center">
          <p className="text-sm text-slate-500">Round</p>
          <p className="text-2xl font-bold text-cyan-600">
            {roundsPlayed + 1}/{MAX_ROUNDS}
          </p>
        </div>
      </div>

      {/* Game area */}
      <div className="min-h-[280px] flex flex-col items-center justify-center">
        {phase === "ready" && (
          <button
            onClick={startGame}
            className="neuro-btn px-8 py-4 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl font-semibold text-lg shadow-lg shadow-indigo-200"
          >
            Start Game
          </button>
        )}

        {(phase === "show" || phase === "input" || phase === "feedback") && (
          <div className="text-center">
            <p className="text-slate-500 mb-4">
              {phase === "show" && "Remember this pattern..."}
              {phase === "input" && "Recreate the pattern"}
              {phase === "feedback" && (isCorrect ? "✓ Correct!" : "✗ Not quite")}
            </p>
            <div className="grid grid-cols-4 gap-2">
              {renderGrid()}
            </div>
            {phase === "input" && (
              <button
                onClick={checkAnswer}
                className="mt-4 px-6 py-2 bg-indigo-500 text-white rounded-lg font-medium hover:bg-indigo-600 transition-colors"
              >
                Check Pattern
              </button>
            )}
          </div>
        )}

        {phase === "result" && (
          <div className="text-center animate-scale-in">
            <div className="text-5xl mb-4">
              {score >= 60 ? "🏆" : score >= 30 ? "⭐" : "💪"}
            </div>
            <h4 className="text-xl font-bold text-slate-800 mb-2">
              {score >= 60 ? "Excellent!" : score >= 30 ? "Good job!" : "Keep practicing!"}
            </h4>
            <p className="text-slate-600">Final Score: {score}</p>
            <p className="text-slate-500 text-sm mt-1">
              Accuracy: {roundsPlayed > 0 ? Math.round((correctRounds / roundsPlayed) * 100) : 0}%
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
