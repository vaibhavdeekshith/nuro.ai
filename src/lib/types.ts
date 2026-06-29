// Cognitive Test Types
export type TestType =
  | "memory_sequence"
  | "reaction_time"
  | "pattern_recognition"
  | "word_recall"
  | "number_memory";

// Dashboard Data Types
export interface BrainScoreData {
  overallScore: number;
  memoryScore: number;
  focusScore: number;
  problemSolvingScore: number;
  trend: "up" | "down" | "stable";
  changePercent: number;
}

export interface DailyLogData {
  date: string;
  sleepHours: number;
  moodLevel: number;
  stressLevel: number;
  energyLevel: number;
  notes?: string;
}

export interface TestResultData {
  id: string;
  testType: TestType;
  score: number;
  accuracy: number;
  completedAt: string;
}

export interface InsightData {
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
}

export interface ProgressChartData {
  date: string;
  brainScore: number;
  memoryScore: number;
  focusScore: number;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Cognitive Game State
export interface MemoryGameState {
  sequence: string[];
  userInput: string[];
  phase: "show" | "input" | "result";
  level: number;
  score: number;
}

export interface ReactionGameState {
  status: "waiting" | "ready" | "clicked" | "result";
  startTime: number | null;
  reactionTime: number | null;
  attempts: number[];
}

export interface PatternGameState {
  pattern: number[][];
  userPattern: number[][];
  phase: "show" | "input" | "result";
  level: number;
  score: number;
}
