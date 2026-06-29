"use client";

import { useState, useEffect, useCallback, useRef } from "react";

interface MemorySequenceProps {
  onComplete: (score: number, accuracy: number, stimuli: string[], response: string[]) => void;
}

const ITEMS = ["🍎", "🚗", "📚", "🌟", "🎵", "🌸", "⚡", "🎨", "🔔", "❤️", "🌙", "🎯"];
const SHOW_TIME = 1000; // ms per item
const LEVELS = [3, 4, 5, 6, 7, 8]; // sequence lengths

export function MemorySequence({ onComplete }: MemorySequenceProps) {
  const [phase, setPhase] = useState<"ready" | "show" | "input" | "result">("ready");
  const [level, setLevel] = useState(0);
  const [sequence, setSequence] = useState<string[]>([]);
  const [userInput, setUserInput] = useState<string[]>([]);
  const [currentShowIndex, setCurrentShowIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [correctAttempts, setCorrectAttempts] = useState(0);
  const [showFeedback, setShowFeedback] = useState<"correct" | "wrong" | null>(null);
  
  // Use refs to track current state in callbacks
  const gameStateRef = useRef({
    level: 0,
    score: 0,
    sequence: [] as string[],
    totalAttempts: 0,
    correctAttempts: 0,
  });
  
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Update ref when state changes
  useEffect(() => {
    gameStateRef.current = {
      level,
      score,
      sequence,
      totalAttempts,
      correctAttempts,
    };
  }, [level, score, sequence, totalAttempts, correctAttempts]);

  const generateSequence = useCallback((length: number) => {
    const seq: string[] = [];
    const availableItems = [...ITEMS];
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * availableItems.length);
      seq.push(availableItems[randomIndex]);
      availableItems.splice(randomIndex, 1);
      if (availableItems.length === 0) break;
    }
    return seq;
  }, []);

  const startLevel = useCallback((levelNum: number) => {
    const seqLength = LEVELS[levelNum] || LEVELS[LEVELS.length - 1];
    const newSequence = generateSequence(seqLength);
    setSequence(newSequence);
    setUserInput([]);
    setCurrentShowIndex(0);
    setPhase("show");
  }, [generateSequence]);

  // Show sequence animation
  useEffect(() => {
    if (phase === "show" && currentShowIndex < sequence.length) {
      const timer = setTimeout(() => {
        setCurrentShowIndex((prev) => prev + 1);
      }, SHOW_TIME);
      return () => clearTimeout(timer);
    } else if (phase === "show" && sequence.length > 0 && currentShowIndex >= sequence.length) {
      // Sequence finished showing
      const timer = setTimeout(() => {
        setPhase("input");
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [phase, currentShowIndex, sequence.length]);

  const handleItemClick = useCallback((item: string) => {
    if (phase !== "input") return;

    setUserInput(prev => {
      const newInput = [...prev, item];
      const currentSequence = gameStateRef.current.sequence;
      const expectedItem = currentSequence[newInput.length - 1];
      
      if (item !== expectedItem) {
        // Wrong answer
        setShowFeedback("wrong");
        setTotalAttempts(t => t + 1);
        
        setTimeout(() => {
          setShowFeedback(null);
          // Game over on wrong answer
          const state = gameStateRef.current;
          const finalScore = state.score;
          const accuracy = state.totalAttempts > 0 
            ? state.correctAttempts / (state.totalAttempts + 1) 
            : 0;
          setPhase("result");
          
          setTimeout(() => {
            onCompleteRef.current(finalScore, accuracy, state.sequence, newInput);
          }, 2000);
        }, 500);
        
        return newInput;
      }

      // Correct answer
      setShowFeedback("correct");
      setTimeout(() => setShowFeedback(null), 200);

      // Check if sequence complete
      if (newInput.length === currentSequence.length) {
        const newScore = gameStateRef.current.score + currentSequence.length * 10;
        setScore(newScore);
        setCorrectAttempts(c => c + 1);
        setTotalAttempts(t => t + 1);
        
        setTimeout(() => {
          const currentLevel = gameStateRef.current.level;
          if (currentLevel < LEVELS.length - 1) {
            // Next level
            const nextLevel = currentLevel + 1;
            setLevel(nextLevel);
            setTimeout(() => startLevel(nextLevel), 500);
          } else {
            // Game complete
            const state = gameStateRef.current;
            const finalScore = newScore;
            const accuracy = (state.correctAttempts + 1) / (state.totalAttempts + 1);
            setPhase("result");
            
            setTimeout(() => {
              onCompleteRef.current(finalScore, accuracy, state.sequence, newInput);
            }, 2000);
          }
        }, 500);
      }
      
      return newInput;
    });
  }, [phase, startLevel]);

  const startGame = useCallback(() => {
    setLevel(0);
    setScore(0);
    setTotalAttempts(0);
    setCorrectAttempts(0);
    setUserInput([]);
    gameStateRef.current = {
      level: 0,
      score: 0,
      sequence: [],
      totalAttempts: 0,
      correctAttempts: 0,
    };
    startLevel(0);
  }, [startLevel]);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
      <div className="text-center mb-6">
        <h3 className="text-xl font-bold text-slate-800">Memory Sequence</h3>
        <p className="text-slate-500 text-sm mt-1">
          Remember and repeat the sequence
        </p>
      </div>

      {/* Score display */}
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
          <p className="text-sm text-slate-500">Length</p>
          <p className="text-2xl font-bold text-cyan-600">{LEVELS[level] || LEVELS[LEVELS.length - 1]}</p>
        </div>
      </div>

      {/* Game area */}
      <div className="min-h-[200px] flex items-center justify-center">
        {phase === "ready" && (
          <button
            onClick={startGame}
            className="neuro-btn px-8 py-4 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl font-semibold text-lg shadow-lg shadow-indigo-200"
          >
            Start Game
          </button>
        )}

        {phase === "show" && (
          <div className="text-center">
            <p className="text-slate-500 mb-4">Remember this sequence...</p>
            <div className="text-6xl animate-scale-in" key={currentShowIndex}>
              {currentShowIndex > 0 ? sequence[currentShowIndex - 1] : "🧠"}
            </div>
            <div className="flex justify-center gap-2 mt-4">
              {sequence.map((_, i) => (
                <div
                  key={i}
                  className={`w-2 h-2 rounded-full ${
                    i < currentShowIndex ? "bg-indigo-500" : "bg-slate-200"
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {phase === "input" && (
          <div className="w-full">
            <p className="text-center text-slate-500 mb-4">
              Repeat the sequence ({userInput.length}/{sequence.length})
            </p>
            <div className="grid grid-cols-4 gap-3 max-w-xs mx-auto">
              {ITEMS.map((item) => (
                <button
                  key={item}
                  onClick={() => handleItemClick(item)}
                  className={`game-cell w-14 h-14 text-2xl rounded-xl border-2 flex items-center justify-center transition-all ${
                    showFeedback === "correct"
                      ? "border-green-400 bg-green-50"
                      : showFeedback === "wrong"
                      ? "border-red-400 bg-red-50"
                      : "border-slate-200 hover:border-indigo-300 hover:bg-indigo-50"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
            <div className="flex justify-center gap-2 mt-4">
              {sequence.map((s, i) => (
                <div
                  key={i}
                  className={`w-3 h-3 rounded-full ${
                    i < userInput.length
                      ? userInput[i] === s
                        ? "bg-green-500"
                        : "bg-red-500"
                      : "bg-slate-200"
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {phase === "result" && (
          <div className="text-center animate-scale-in">
            <div className="text-5xl mb-4">
              {score >= 100 ? "🏆" : score >= 50 ? "⭐" : "💪"}
            </div>
            <h4 className="text-xl font-bold text-slate-800 mb-2">
              {score >= 100 ? "Excellent!" : score >= 50 ? "Good job!" : "Keep practicing!"}
            </h4>
            <p className="text-slate-500">Final Score: {score}</p>
          </div>
        )}
      </div>
    </div>
  );
}
