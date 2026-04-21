import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

// ─── GET: Aggregated leaderboard stats ─────────────────────────────────────────

export async function GET() {
  try {
    // Run all independent queries in parallel for speed
    const [
      totalSessions,
      totalMessages,
      totalBenchmarks,
      avgLatencyByProvider,
      mostUsedModels,
      topRatedResponses,
      recentActivity,
    ] = await Promise.all([
      // 1. Total sessions
      prisma.session.count(),

      // 2. Total messages
      prisma.message.count(),

      // 3. Total benchmark runs
      prisma.benchmarkRun.count(),

      // 4. Average latency by provider (from benchmark runs)
      prisma.benchmarkRun.groupBy({
        by: ["provider"],
        _avg: { latencyMs: true },
        _count: { id: true },
        orderBy: { _avg: { latencyMs: "asc" } },
      }),

      // 5. Most used models (top 10) — aggregate across sessions & benchmarks
      prisma.$queryRaw<Array<{ model: string; count: number; source: string }>>(
        Prisma.sql`
          SELECT model, COUNT(*) as count, 'session' as source
          FROM sessions
          GROUP BY model
          UNION ALL
          SELECT model, COUNT(*) as count, 'benchmark' as source
          FROM benchmark_runs
          GROUP BY model
          ORDER BY count DESC
          LIMIT 10
        `
      ),

      // 6. Top rated responses (rating is set, sorted descending)
      prisma.benchmarkRun.findMany({
        where: { rating: { not: null } },
        orderBy: { rating: "desc" },
        take: 10,
        select: {
          id: true,
          provider: true,
          model: true,
          prompt: true,
          response: true,
          rating: true,
          latencyMs: true,
          createdAt: true,
        },
      }),

      // 7. Activity over last 7 days (sessions per day)
      prisma.$queryRaw<Array<{ date: string; sessions: number; messages: number }>>(
        Prisma.sql`
          SELECT
            DATE(s.createdAt) as date,
            COUNT(DISTINCT s.id) as sessions,
            COALESCE(SUM(m.count), 0) as messages
          FROM sessions s
          LEFT JOIN (
            SELECT sessionId, COUNT(*) as count
            FROM messages
            GROUP BY sessionId
          ) m ON m.sessionId = s.id
          WHERE s.createdAt >= datetime('now', '-7 days')
          GROUP BY DATE(s.createdAt)
          ORDER BY date DESC
        `
      ),
    ]);

    // ─── Build the response ──────────────────────────────────────────────────

    const leaderboard = {
      overview: {
        totalSessions,
        totalMessages,
        totalBenchmarks,
      },
      averageLatencyByProvider: avgLatencyByProvider.map((item) => ({
        provider: item.provider,
        avgLatencyMs: Math.round(item._avg.latencyMs ?? 0),
        totalRuns: item._count.id,
      })),
      mostUsedModels: mostUsedModels.map((item) => ({
        model: item.model,
        count: item.count,
        source: item.source,
      })),
      topRatedResponses: topRatedResponses.map((item) => ({
        ...item,
        rating: item.rating!,
        responsePreview:
          item.response.length > 200
            ? item.response.slice(0, 200) + "..."
            : item.response,
      })),
      activityLast7Days: recentActivity.map((item) => ({
        date: item.date,
        sessions: Number(item.sessions),
        messages: Number(item.messages),
      })),
      generatedAt: new Date().toISOString(),
    };

    return NextResponse.json(leaderboard);
  } catch (error) {
    console.error("[GET /api/leaderboard]", error);
    return NextResponse.json(
      { error: "Failed to fetch leaderboard data" },
      { status: 500 }
    );
  }
}
