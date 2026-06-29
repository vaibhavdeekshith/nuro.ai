/**
 * NeuroAI Cognitive Model
 * 
 * This module simulates AI-powered cognitive health predictions.
 * In a production environment, this would integrate with TensorFlow Lite
 * or a cloud ML service for real predictions.
 */

import type { InsightData } from "./types";

interface ModelInput {
  sleepHours: number;
  moodLevel: number;
  stressLevel: number;
  energyLevel: number;
  recentTestScores: number[];
  steps?: number;
  activeMinutes?: number;
}

interface ModelOutput {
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

// Normalize value to 0-1 range
function normalize(value: number, min: number, max: number): number {
  return Math.max(0, Math.min(1, (value - min) / (max - min)));
}

// Calculate sleep impact on cognitive function
function calculateSleepImpact(sleepHours: number): number {
  // Optimal sleep is 7-9 hours
  if (sleepHours >= 7 && sleepHours <= 9) {
    return 1.0;
  } else if (sleepHours >= 6 && sleepHours < 7) {
    return 0.85;
  } else if (sleepHours >= 5 && sleepHours < 6) {
    return 0.7;
  } else if (sleepHours < 5) {
    return 0.5;
  } else if (sleepHours > 9) {
    return 0.9; // Oversleeping has slight negative effect
  }
  return 0.75;
}

// Calculate stress impact (inverse relationship)
function calculateStressImpact(stressLevel: number): number {
  // stressLevel is 1-5, lower stress = better cognitive function
  return 1 - (stressLevel - 1) * 0.15;
}

// Calculate activity impact
function calculateActivityImpact(
  steps: number = 5000,
  activeMinutes: number = 30
): number {
  const stepScore = normalize(steps, 0, 10000);
  const activityScore = normalize(activeMinutes, 0, 60);
  return (stepScore + activityScore) / 2;
}

// Generate personalized suggestion based on factors
function generateSuggestion(
  sleepImpact: number,
  stressImpact: number,
  activityImpact: number,
  focusScore: number,
  memoryScore: number
): { activity: string; message: string } {
  const suggestions = [];
  
  if (sleepImpact < 0.8) {
    suggestions.push({
      activity: "Sleep Optimization",
      message: "Your sleep quality may be affecting your cognitive performance. Try to get 7-9 hours of quality sleep tonight.",
      priority: 1 - sleepImpact
    });
  }
  
  if (stressImpact < 0.8) {
    suggestions.push({
      activity: "Stress Management",
      message: "High stress levels detected. Consider a 10-minute meditation or deep breathing exercise.",
      priority: 1 - stressImpact
    });
  }
  
  if (activityImpact < 0.5) {
    suggestions.push({
      activity: "Physical Activity",
      message: "Light exercise can boost your brain power. Try a 15-minute walk to improve focus and memory.",
      priority: 0.8 - activityImpact
    });
  }
  
  if (focusScore < 0.6) {
    suggestions.push({
      activity: "Focus Training",
      message: "Your attention levels could use a boost. Try the Pattern Recognition game to sharpen your focus.",
      priority: 0.7 - focusScore
    });
  }
  
  if (memoryScore < 0.6) {
    suggestions.push({
      activity: "Memory Exercise",
      message: "Keep your memory sharp with the Memory Sequence game. Practice makes perfect!",
      priority: 0.7 - memoryScore
    });
  }
  
  // Default positive message
  if (suggestions.length === 0) {
    return {
      activity: "Maintain Routine",
      message: "Great job! Your cognitive metrics look healthy. Keep up your current routine and stay hydrated."
    };
  }
  
  // Return highest priority suggestion
  suggestions.sort((a, b) => b.priority - a.priority);
  return {
    activity: suggestions[0].activity,
    message: suggestions[0].message
  };
}

/**
 * Predict cognitive state based on input data
 * This simulates what a real ML model would do
 */
export function predictCognitiveState(input: ModelInput): ModelOutput {
  // Calculate impact factors
  const sleepImpact = calculateSleepImpact(input.sleepHours);
  const stressImpact = calculateStressImpact(input.stressLevel);
  const activityImpact = calculateActivityImpact(input.steps, input.activeMinutes);
  
  // Calculate base scores from mood and energy
  const moodFactor = normalize(input.moodLevel, 1, 5);
  const energyFactor = normalize(input.energyLevel, 1, 5);
  
  // Calculate recent performance factor
  const recentPerformance = input.recentTestScores.length > 0
    ? input.recentTestScores.reduce((a, b) => a + b, 0) / input.recentTestScores.length / 100
    : 0.5;
  
  // Weighted combination for focus score
  // Focus is more affected by sleep and stress
  const focusScore = Math.min(1, Math.max(0,
    sleepImpact * 0.3 +
    stressImpact * 0.25 +
    activityImpact * 0.15 +
    energyFactor * 0.15 +
    recentPerformance * 0.15
  ));
  
  // Memory score calculation
  // Memory is more affected by sleep and recent practice
  const memoryScore = Math.min(1, Math.max(0,
    sleepImpact * 0.35 +
    stressImpact * 0.15 +
    activityImpact * 0.1 +
    moodFactor * 0.15 +
    recentPerformance * 0.25
  ));
  
  // Overall brain score (0-100)
  const overallBrainScore = Math.round(
    ((focusScore + memoryScore) / 2 * 0.4 +
    sleepImpact * 0.25 +
    stressImpact * 0.2 +
    activityImpact * 0.15) * 100
  );
  
  // Generate personalized suggestion
  const { activity, message } = generateSuggestion(
    sleepImpact,
    stressImpact,
    activityImpact,
    focusScore,
    memoryScore
  );
  
  return {
    focusScore: Math.round(focusScore * 100) / 100,
    memoryScore: Math.round(memoryScore * 100) / 100,
    overallBrainScore,
    suggestedActivity: activity,
    message,
    factors: {
      sleepImpact: Math.round(sleepImpact * 100) / 100,
      stressImpact: Math.round(stressImpact * 100) / 100,
      activityImpact: Math.round(activityImpact * 100) / 100
    }
  };
}

/**
 * Update baseline scores using exponential moving average
 */
export function updateBaseline(
  oldScore: number,
  newScore: number,
  alpha: number = 0.1
): number {
  return Math.round((oldScore * (1 - alpha) + newScore * alpha) * 100) / 100;
}

/**
 * Calculate trend from historical data
 */
export function calculateTrend(
  scores: number[]
): { trend: "up" | "down" | "stable"; changePercent: number } {
  if (scores.length < 2) {
    return { trend: "stable", changePercent: 0 };
  }
  
  const recent = scores.slice(-3);
  const older = scores.slice(-6, -3);
  
  if (older.length === 0) {
    return { trend: "stable", changePercent: 0 };
  }
  
  const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
  const olderAvg = older.reduce((a, b) => a + b, 0) / older.length;
  
  const changePercent = Math.round(((recentAvg - olderAvg) / olderAvg) * 100);
  
  if (changePercent > 5) {
    return { trend: "up", changePercent };
  } else if (changePercent < -5) {
    return { trend: "down", changePercent: Math.abs(changePercent) };
  }
  
  return { trend: "stable", changePercent: Math.abs(changePercent) };
}
