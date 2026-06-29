import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { aiInsights, dailyLogs, cognitiveTests } from "@/db/schema";
import { eq, desc, and } from "drizzle-orm";
import { predictCognitiveState, calculateTrend } from "@/lib/ai-model";
import { format } from "date-fns";

// GET /api/insights - Get AI insights for a user
export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get("userId");
    const date = request.nextUrl.searchParams.get("date");

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "User ID required" },
        { status: 400 }
      );
    }

    // Get the latest insight
    const insights = await db
      .select()
      .from(aiInsights)
      .where(
        date
          ? and(eq(aiInsights.userId, userId), eq(aiInsights.date, date))
          : eq(aiInsights.userId, userId)
      )
      .orderBy(desc(aiInsights.date))
      .limit(1);

    if (insights.length === 0) {
      // Generate a default insight if none exists
      const defaultInsight = predictCognitiveState({
        sleepHours: 7,
        moodLevel: 3,
        stressLevel: 3,
        energyLevel: 3,
        recentTestScores: [],
      });

      return NextResponse.json({
        success: true,
        data: {
          ...defaultInsight,
          date: format(new Date(), "yyyy-MM-dd"),
          isDefault: true,
        },
      });
    }

    // Get historical scores for trend calculation
    const historicalInsights = await db
      .select({ overallBrainScore: aiInsights.overallBrainScore })
      .from(aiInsights)
      .where(eq(aiInsights.userId, userId))
      .orderBy(desc(aiInsights.date))
      .limit(7);

    const scores = historicalInsights
      .map((i) => i.overallBrainScore)
      .filter((s): s is number => s !== null)
      .reverse();

    const trendData = calculateTrend(scores);

    return NextResponse.json({
      success: true,
      data: {
        ...insights[0],
        trend: trendData.trend,
        changePercent: trendData.changePercent,
      },
    });
  } catch (error) {
    console.error("Error fetching insights:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch insights" },
      { status: 500 }
    );
  }
}

// POST /api/insights/generate - Generate new insight based on all available data
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "User ID required" },
        { status: 400 }
      );
    }

    const today = format(new Date(), "yyyy-MM-dd");

    // Get latest daily log
    const latestLog = await db
      .select()
      .from(dailyLogs)
      .where(eq(dailyLogs.userId, userId))
      .orderBy(desc(dailyLogs.date))
      .limit(1);

    // Get recent test scores
    const recentTests = await db
      .select({ score: cognitiveTests.score })
      .from(cognitiveTests)
      .where(eq(cognitiveTests.userId, userId))
      .orderBy(desc(cognitiveTests.completedAt))
      .limit(5);

    const recentTestScores = recentTests.map((t) => t.score);

    // Generate insight
    const inputData = {
      sleepHours: latestLog[0]?.sleepHours || 7,
      moodLevel: latestLog[0]?.moodLevel || 3,
      stressLevel: latestLog[0]?.stressLevel || 3,
      energyLevel: latestLog[0]?.energyLevel || 3,
      recentTestScores,
    };

    const insight = predictCognitiveState(inputData);

    // Save the insight
    const existingInsight = await db
      .select()
      .from(aiInsights)
      .where(and(eq(aiInsights.userId, userId), eq(aiInsights.date, today)))
      .limit(1);

    let savedInsight;
    if (existingInsight.length > 0) {
      const updated = await db
        .update(aiInsights)
        .set({
          focusScore: insight.focusScore,
          memoryScore: insight.memoryScore,
          overallBrainScore: insight.overallBrainScore,
          suggestedActivity: insight.suggestedActivity,
          message: insight.message,
          factors: insight.factors,
        })
        .where(eq(aiInsights.id, existingInsight[0].id))
        .returning();
      savedInsight = updated[0];
    } else {
      const created = await db
        .insert(aiInsights)
        .values({
          userId,
          date: today,
          focusScore: insight.focusScore,
          memoryScore: insight.memoryScore,
          overallBrainScore: insight.overallBrainScore,
          suggestedActivity: insight.suggestedActivity,
          message: insight.message,
          factors: insight.factors,
        })
        .returning();
      savedInsight = created[0];
    }

    // Get historical scores for trend
    const historicalInsights = await db
      .select({ overallBrainScore: aiInsights.overallBrainScore })
      .from(aiInsights)
      .where(eq(aiInsights.userId, userId))
      .orderBy(desc(aiInsights.date))
      .limit(7);

    const scores = historicalInsights
      .map((i) => i.overallBrainScore)
      .filter((s): s is number => s !== null)
      .reverse();

    const trendData = calculateTrend(scores);

    return NextResponse.json({
      success: true,
      data: {
        ...savedInsight,
        trend: trendData.trend,
        changePercent: trendData.changePercent,
      },
    });
  } catch (error) {
    console.error("Error generating insight:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate insight" },
      { status: 500 }
    );
  }
}
