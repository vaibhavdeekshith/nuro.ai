"use client";

import { useState } from "react";
import { format } from "date-fns";

interface DailyLogFormProps {
  userId: string;
  onSubmit: (data: {
    sleepHours: number;
    moodLevel: number;
    stressLevel: number;
    energyLevel: number;
    notes: string;
  }) => Promise<void>;
  initialData?: {
    sleepHours?: number;
    moodLevel?: number;
    stressLevel?: number;
    energyLevel?: number;
    notes?: string;
  };
}

const moodEmojis = ["😢", "😕", "😐", "🙂", "😄"];
const stressLabels = ["Very Low", "Low", "Moderate", "High", "Very High"];
const energyLabels = ["Exhausted", "Tired", "Normal", "Energetic", "Very Energetic"];

export function DailyLogForm({ userId, onSubmit, initialData }: DailyLogFormProps) {
  const [sleepHours, setSleepHours] = useState(initialData?.sleepHours ?? 7);
  const [moodLevel, setMoodLevel] = useState(initialData?.moodLevel ?? 3);
  const [stressLevel, setStressLevel] = useState(initialData?.stressLevel ?? 3);
  const [energyLevel, setEnergyLevel] = useState(initialData?.energyLevel ?? 3);
  const [notes, setNotes] = useState(initialData?.notes ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmit({ sleepHours, moodLevel, stressLevel, energyLevel, notes });
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 3000);
    } catch (error) {
      console.error("Failed to submit log:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Date header */}
      <div className="text-center pb-4 border-b border-slate-100">
        <p className="text-sm text-slate-500">Today&apos;s Entry</p>
        <p className="text-lg font-semibold text-slate-800">
          {format(new Date(), "EEEE, MMMM d, yyyy")}
        </p>
      </div>

      {/* Sleep Hours */}
      <div>
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-3">
          <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
          Sleep Duration
        </label>
        <div className="flex items-center gap-4">
          <input
            type="range"
            min="0"
            max="12"
            step="0.5"
            value={sleepHours}
            onChange={(e) => setSleepHours(parseFloat(e.target.value))}
            className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-500"
          />
          <span className="w-20 text-center py-2 px-3 bg-indigo-50 rounded-lg text-indigo-700 font-semibold">
            {sleepHours}h
          </span>
        </div>
        <div className="flex justify-between text-xs text-slate-400 mt-1 px-1">
          <span>0h</span>
          <span>6h</span>
          <span>12h</span>
        </div>
      </div>

      {/* Mood Level */}
      <div>
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-3">
          <svg className="w-5 h-5 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          How are you feeling?
        </label>
        <div className="flex justify-between gap-2">
          {moodEmojis.map((emoji, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setMoodLevel(index + 1)}
              className={`flex-1 py-3 text-2xl rounded-xl border-2 transition-all ${
                moodLevel === index + 1
                  ? "border-purple-500 bg-purple-50 scale-110"
                  : "border-slate-200 hover:border-purple-200"
              }`}
            >
              {emoji}
            </button>
          ))}
        </div>
      </div>

      {/* Stress Level */}
      <div>
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-3">
          <svg className="w-5 h-5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          Stress Level
        </label>
        <div className="flex gap-2">
          {stressLabels.map((label, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setStressLevel(index + 1)}
              className={`flex-1 py-2 px-1 text-xs font-medium rounded-lg border-2 transition-all ${
                stressLevel === index + 1
                  ? "border-amber-500 bg-amber-50 text-amber-700"
                  : "border-slate-200 text-slate-500 hover:border-amber-200"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Energy Level */}
      <div>
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-3">
          <svg className="w-5 h-5 text-cyan-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          Energy Level
        </label>
        <div className="flex gap-2">
          {energyLabels.map((label, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setEnergyLevel(index + 1)}
              className={`flex-1 py-2 px-1 text-xs font-medium rounded-lg border-2 transition-all ${
                energyLevel === index + 1
                  ? "border-cyan-500 bg-cyan-50 text-cyan-700"
                  : "border-slate-200 text-slate-500 hover:border-cyan-200"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Notes */}
      <div>
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-3">
          <svg className="w-5 h-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          Notes (optional)
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="How was your day? Any thoughts or observations..."
          rows={3}
          className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 outline-none transition-all resize-none text-slate-700"
        />
      </div>

      {/* Submit button */}
      <button
        type="submit"
        disabled={isSubmitting}
        className={`w-full py-4 rounded-xl font-semibold text-white transition-all ${
          submitted
            ? "bg-green-500"
            : isSubmitting
            ? "bg-slate-400 cursor-not-allowed"
            : "bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 shadow-lg shadow-indigo-200"
        }`}
      >
        {submitted ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Saved!
          </span>
        ) : isSubmitting ? (
          "Saving..."
        ) : (
          "Save Today's Log"
        )}
      </button>
    </form>
  );
}
