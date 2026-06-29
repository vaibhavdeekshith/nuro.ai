import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { aiInsights, dailyLogs, cognitiveTests } from "@/db/schema";
import { eq, desc, and, gte, sql } from "drizzle-orm";
import { format, subDays, parseISO } from "date-fns";

// GET /api/progress - Get progress data for charts
export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get("userId");
    const days = parseInt(request.nextUrl.searchParams.get("days") || "30");

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "User ID required" },
        { status: 400 }
      );
    }

    const startDate = format(subDays(new Date(), days), "yyyy-MM-dd");

    // Get AI insights for the period
    const insights = await db
      .select({
        date: aiInsights.date,
        focusScore: aiInsights.focusScore,
        memoryScore: aiInsights.memoryScore,
        overallBrainScore: aiInsights.overallBrainScore,
      })
      .from(aiInsights)
      .where(
        and(
          eq(aiInsights.userId, userId),
          gte(aiInsights.date, startDate)
        )
      )
      .orderBy(aiInsights.date);

    // Get daily logs for the period
    const logs = await db
      .select({
        date: dailyLogs.date,
        sleepHours: dailyLogs.sleepHours,
        moodLevel: dailyLogs.moodLevel,
        stressLevel: dailyLogs.stressLevel,
        energyLevel: dailyLogs.energyLevel,
      })
      .from(dailyLogs)
      .where(
        and(
          eq(dailyLogs.userId, userId),
          gte(dailyLogs.date, startDate)
        )
      )
      .orderBy(dailyLogs.date);

    // Get test results summary by type
    const testStats = await db
      .select({
        testType: cognitiveTests.testType,
        avgScore: sql<number>`avg(${cognitiveTests.score})`,
        testCount: sql<number>`count(*)`,
        bestScore: sql<number>`max(${cognitiveTests.score})`,
      })
      .from(cognitiveTests)
      .where(eq(cognitiveTests.userId, userId))
      .groupBy(cognitiveTests.testType);

    // Calculate summary statistics
    const brainScores = insights
      .map((i) => i.overallBrainScore)
      .filter((s): s is number => s !== null);

    const currentScore = brainScores.length > 0 ? brainScores[brainScores.length - 1] : null;
    const avgScore = brainScores.length > 0
      ? Math.round(brainScores.reduce((a, b) => a + b, 0) / brainScores.length)
      : null;
    const highestScore = brainScores.length > 0 ? Math.max(...brainScores) : null;
    const lowestScore = brainScores.length > 0 ? Math.min(...brainScores) : null;

    // Calculate streak (consecutive days with data)
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < days; i++) {
      const checkDate = format(subDays(today, i), "yyyy-MM-dd");
      const hasData = logs.some((l) => l.date === checkDate) ||
                      insights.some((i) => i.date === checkDate);
      if (hasData) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        chartData: {
          insights: insights.map((i) => ({
            date: i.date,
            brainScore: i.overallBrainScore || 0,
            memoryScore: Math.round((i.memoryScore || 0) * 100),
            focusScore: Math.round((i.focusScore || 0) * 100),
          })),
          dailyLogs: logs,
        },
        testStats: testStats.map((t) => ({
          testType: t.testType,
          avgScore: Math.round(Number(t.avgScore) || 0),
          testCount: Number(t.testCount) || 0,
          bestScore: Math.round(Number(t.bestScore) || 0),
        })),
        summary: {
          currentScore,
          avgScore,
          highestScore,
          lowestScore,
          streak,
          totalTests: testStats.reduce((sum, t) => sum + (Number(t.testCount) || 0), 0),
          daysTracked: logs.length,
        },
      },
    });
  } catch (error) {
    console.error("Error fetching progress:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch progress data" },
      { status: 500 }
    );
  }
}
