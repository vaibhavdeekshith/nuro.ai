import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { dailyLogs, userProfiles, aiInsights } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { predictCognitiveState } from "@/lib/ai-model";

// GET /api/daily-logs - Get daily logs for a user
export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get("userId");
    const date = request.nextUrl.searchParams.get("date");
    const limit = parseInt(request.nextUrl.searchParams.get("limit") || "30");

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "User ID required" },
        { status: 400 }
      );
    }

    let query = db
      .select()
      .from(dailyLogs)
      .where(
        date
          ? and(eq(dailyLogs.userId, userId), eq(dailyLogs.date, date))
          : eq(dailyLogs.userId, userId)
      )
      .orderBy(desc(dailyLogs.date))
      .limit(limit);

    const logs = await query;

    return NextResponse.json({ success: true, data: logs });
  } catch (error) {
    console.error("Error fetching daily logs:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch daily logs" },
      { status: 500 }
    );
  }
}

// POST /api/daily-logs - Create or update daily log
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, date, sleepHours, moodLevel, stressLevel, energyLevel, notes } = body;

    if (!userId || !date) {
      return NextResponse.json(
        { success: false, error: "User ID and date required" },
        { status: 400 }
      );
    }

    // Check if log already exists for this date
    const existingLog = await db
      .select()
      .from(dailyLogs)
      .where(and(eq(dailyLogs.userId, userId), eq(dailyLogs.date, date)))
      .limit(1);

    let log;
    if (existingLog.length > 0) {
      // Update existing log
      const updated = await db
        .update(dailyLogs)
        .set({
          sleepHours,
          moodLevel,
          stressLevel,
          energyLevel,
          notes,
        })
        .where(eq(dailyLogs.id, existingLog[0].id))
        .returning();
      log = updated[0];
    } else {
      // Create new log
      const created = await db
        .insert(dailyLogs)
        .values({
          userId,
          date,
          sleepHours,
          moodLevel,
          stressLevel,
          energyLevel,
          notes,
        })
        .returning();
      log = created[0];
    }

    // Generate AI insight based on the new data
    const insight = predictCognitiveState({
      sleepHours: sleepHours || 7,
      moodLevel: moodLevel || 3,
      stressLevel: stressLevel || 3,
      energyLevel: energyLevel || 3,
      recentTestScores: [],
    });

    // Save or update AI insight
    const existingInsight = await db
      .select()
      .from(aiInsights)
      .where(and(eq(aiInsights.userId, userId), eq(aiInsights.date, date)))
      .limit(1);

    if (existingInsight.length > 0) {
      await db
        .update(aiInsights)
        .set({
          focusScore: insight.focusScore,
          memoryScore: insight.memoryScore,
          overallBrainScore: insight.overallBrainScore,
          suggestedActivity: insight.suggestedActivity,
          message: insight.message,
          factors: insight.factors,
        })
        .where(eq(aiInsights.id, existingInsight[0].id));
    } else {
      await db.insert(aiInsights).values({
        userId,
        date,
        focusScore: insight.focusScore,
        memoryScore: insight.memoryScore,
        overallBrainScore: insight.overallBrainScore,
        suggestedActivity: insight.suggestedActivity,
        message: insight.message,
        factors: insight.factors,
      });
    }

    return NextResponse.json({
      success: true,
      data: { log, insight },
    });
  } catch (error) {
    console.error("Error saving daily log:", error);
    return NextResponse.json(
      { success: false, error: "Failed to save daily log" },
      { status: 500 }
    );
  }
}
