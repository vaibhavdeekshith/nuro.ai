import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { cognitiveTests, userProfiles } from "@/db/schema";
import { eq, desc, and, gte } from "drizzle-orm";
import { updateBaseline } from "@/lib/ai-model";

// GET /api/cognitive-tests - Get test results for a user
export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get("userId");
    const testType = request.nextUrl.searchParams.get("testType");
    const limit = parseInt(request.nextUrl.searchParams.get("limit") || "20");

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "User ID required" },
        { status: 400 }
      );
    }

    const conditions = [eq(cognitiveTests.userId, userId)];
    if (testType) {
      conditions.push(eq(cognitiveTests.testType, testType));
    }

    const tests = await db
      .select()
      .from(cognitiveTests)
      .where(and(...conditions))
      .orderBy(desc(cognitiveTests.completedAt))
      .limit(limit);

    return NextResponse.json({ success: true, data: tests });
  } catch (error) {
    console.error("Error fetching cognitive tests:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch tests" },
      { status: 500 }
    );
  }
}

// POST /api/cognitive-tests - Save a new test result
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      userId,
      testType,
      stimuli,
      response,
      score,
      accuracy,
      reactionTimeMs,
      difficulty,
    } = body;

    if (!userId || !testType || score === undefined) {
      return NextResponse.json(
        { success: false, error: "User ID, test type, and score required" },
        { status: 400 }
      );
    }

    // Save the test result
    const newTest = await db
      .insert(cognitiveTests)
      .values({
        userId,
        testType,
        stimuli: stimuli || [],
        response: response || [],
        score,
        accuracy: accuracy || null,
        reactionTimeMs: reactionTimeMs || null,
        difficulty: difficulty || 1,
      })
      .returning();

    // Update user's baseline scores based on test type
    const user = await db
      .select()
      .from(userProfiles)
      .where(eq(userProfiles.id, userId))
      .limit(1);

    if (user.length > 0) {
      const currentUser = user[0];
      let updateData: Record<string, number> = {};

      // Normalize score to 0-100 range based on test type
      const normalizedScore = Math.min(100, Math.max(0, score));

      if (testType === "memory_sequence" || testType === "word_recall") {
        const newBaseline = updateBaseline(
          currentUser.baselineMemoryScore || 50,
          normalizedScore
        );
        updateData.baselineMemoryScore = newBaseline;
      } else if (testType === "reaction_time") {
        // For reaction time, lower is better (convert to score)
        const reactionScore = Math.max(0, 100 - (reactionTimeMs || 300) / 5);
        const newBaseline = updateBaseline(
          currentUser.baselineFocusScore || 50,
          reactionScore
        );
        updateData.baselineFocusScore = newBaseline;
      } else if (testType === "pattern_recognition") {
        const newBaseline = updateBaseline(
          currentUser.baselineProblemSolvingScore || 50,
          normalizedScore
        );
        updateData.baselineProblemSolvingScore = newBaseline;
      }

      if (Object.keys(updateData).length > 0) {
        await db
          .update(userProfiles)
          .set({ ...updateData, updatedAt: new Date() })
          .where(eq(userProfiles.id, userId));
      }
    }

    return NextResponse.json({ success: true, data: newTest[0] }, { status: 201 });
  } catch (error) {
    console.error("Error saving cognitive test:", error);
    return NextResponse.json(
      { success: false, error: "Failed to save test" },
      { status: 500 }
    );
  }
}
