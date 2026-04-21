"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Trophy,
  MessageSquare,
  BarChart3,
  Zap,
  Star,
  Loader2,
  TrendingUp,
  Clock,
  Award,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn, formatLatency } from "@/lib/utils";
import { toast } from "sonner";

// Matches the actual API response from /api/leaderboard
interface LeaderboardData {
  overview: {
    totalSessions: number;
    totalMessages: number;
    totalBenchmarks: number;
  };
  averageLatencyByProvider: Array<{
    provider: string;
    avgLatencyMs: number;
    totalRuns: number;
  }>;
  mostUsedModels: Array<{
    model: string;
    count: number;
    source: string;
  }>;
  topRatedResponses: Array<{
    id: string;
    provider: string;
    model: string;
    prompt: string;
    response: string;
    responsePreview: string;
    rating: number;
    latencyMs: number;
    createdAt: string;
  }>;
  activityLast7Days: Array<{
    date: string;
    sessions: number;
    messages: number;
  }>;
  generatedAt: string;
}

const MEDALS = ["🥇", "🥈", "🥉"];

export default function LeaderboardTab() {
  const [stats, setStats] = useState<LeaderboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/leaderboard");
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setStats(data);
    } catch {
      toast.error("Failed to load leaderboard stats");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const overview = stats?.overview ?? { totalSessions: 0, totalMessages: 0, totalBenchmarks: 0 };
  const avgLatency = stats?.averageLatencyByProvider ?? [];
  const mostUsedModels = stats?.mostUsedModels ?? [];
  const topRated = stats?.topRatedResponses ?? [];
  const activity = stats?.activityLast7Days ?? [];
  const maxActivity = Math.max(...activity.map((d) => d.sessions + d.messages), 1);

  // Compute overall avg latency from provider averages
  const overallAvgLatency = avgLatency.length > 0
    ? Math.round(avgLatency.reduce((sum, p) => sum + p.avgLatencyMs, 0) / avgLatency.length)
    : 0;

  const statCards = [
    { label: "Total Tests", value: overview.totalSessions, icon: BarChart3, color: "text-blue-400" },
    { label: "Playground", value: overview.totalMessages, icon: MessageSquare, color: "text-purple-400" },
    { label: "Benchmarks", value: overview.totalBenchmarks, icon: Zap, color: "text-amber-400" },
    { label: "Avg Latency", value: overallAvgLatency > 0 ? formatLatency(overallAvgLatency) : "N/A", icon: Clock, color: "text-green-400" },
    { label: "Models Used", value: mostUsedModels.length, icon: Star, color: "text-yellow-400" },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {statCards.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="flex items-center gap-3 p-4">
              <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface", stat.color)}>
                <stat.icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-lg font-bold text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* 7-Day Activity Chart */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-4 w-4 text-primary" />
              7-Day Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            {activity.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No activity yet</p>
            ) : (
              <div className="flex items-end gap-2 h-32">
                {activity.map((day) => {
                  const total = day.sessions + day.messages;
                  const pct = (total / maxActivity) * 100;
                  const isToday = new Date(day.date).toDateString() === new Date().toDateString();
                  return (
                    <div key={day.date} className="flex flex-1 flex-col items-center gap-1">
                      <span className="text-[0.6rem] text-muted-foreground">{total}</span>
                      <div
                        className={cn(
                          "w-full rounded-t-md transition-all duration-300 min-h-[4px]",
                          isToday ? "bg-primary" : "bg-primary/30"
                        )}
                        style={{ height: `${Math.max(pct, 5)}%` }}
                      />
                      <span className={cn("text-[0.6rem]", isToday ? "text-foreground font-medium" : "text-muted-foreground")}>
                        {new Date(day.date).toLocaleDateString("en", { weekday: "short" }).slice(0, 3)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Provider Latency */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Clock className="h-4 w-4 text-primary" />
              Avg Latency by Provider
            </CardTitle>
          </CardHeader>
          <CardContent>
            {avgLatency.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No benchmark data yet</p>
            ) : (
              <div className="space-y-3">
                {avgLatency.map((item) => (
                  <div key={item.provider} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-primary" />
                      <span className="text-sm font-medium text-foreground capitalize">{item.provider}</span>
                      <span className="text-xs text-muted-foreground">({item.totalRuns} runs)</span>
                    </div>
                    <span className="text-sm font-mono text-muted-foreground">{formatLatency(item.avgLatencyMs)}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Most Used Models */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <BarChart3 className="h-4 w-4 text-primary" />
              Most Used Models
            </CardTitle>
          </CardHeader>
          <CardContent>
            {mostUsedModels.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No data yet</p>
            ) : (
              <div className="space-y-2">
                {mostUsedModels.slice(0, 8).map((item, idx) => (
                  <div key={`${item.model}-${item.source}`} className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-medium text-foreground truncate">{item.model}</span>
                      <Badge variant="outline" className="text-[0.6rem] shrink-0">{item.source}</Badge>
                    </div>
                    <span className="text-sm font-mono text-muted-foreground">{item.count}x</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Rated Responses */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Trophy className="h-4 w-4 text-primary" />
              Top Rated Responses
            </CardTitle>
          </CardHeader>
          <CardContent>
            {topRated.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 gap-2">
                <Award className="h-10 w-10 text-muted-foreground/30" />
                <p className="text-sm text-muted-foreground">Rate responses in the playground to see them here</p>
              </div>
            ) : (
              <div className="space-y-2">
                {topRated.slice(0, 8).map((item, idx) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 rounded-lg border border-border p-3 hover:bg-surface-hover/50 transition-colors"
                  >
                    <span className="text-lg shrink-0">{MEDALS[idx] ?? <span className="text-sm text-muted-foreground">#{idx + 1}</span>}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className="text-[0.6rem]">
                          {item.provider} / {item.model}
                        </Badge>
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={cn(
                                "h-3 w-3",
                                i < item.rating ? "text-yellow-400" : "text-muted-foreground/30"
                              )}
                              fill={i < item.rating ? "currentColor" : "none"}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {item.responsePreview || item.response.slice(0, 150)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
