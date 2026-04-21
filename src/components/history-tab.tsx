"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  Trash2,
  Clock,
  MessageSquare,
  BarChart3,
  Star,
  ChevronDown,
  ChevronUp,
  Loader2,
  X,
  FlaskConical,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { cn, formatDate } from "@/lib/utils";
import { toast } from "sonner";

interface Session {
  id: string;
  title: string;
  provider: string;
  model: string;
  createdAt: string;
  _count?: { messages: number };
  type?: "playground" | "benchmark";
}

const ITEMS_PER_PAGE = 20;

export default function HistoryTab() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "playground" | "benchmark">("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(ITEMS_PER_PAGE),
        ...(search && { search }),
      });
      const res = await fetch(`/api/sessions?${params}`);
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setSessions(data.sessions ?? []);
      setTotal(data.total ?? 0);
    } catch {
      toast.error("Failed to load sessions");
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const deleteSession = async (id: string) => {
    try {
      await fetch(`/api/sessions?id=${id}`, { method: "DELETE" });
      setSessions((prev) => prev.filter((s) => s.id !== id));
      setTotal((prev) => prev - 1);
      toast.success("Session deleted");
    } catch {
      toast.error("Failed to delete session");
    }
  };

  const clearAll = async () => {
    try {
      await Promise.all(sessions.map((s) => fetch(`/api/sessions?id=${s.id}`, { method: "DELETE" })));
      setSessions([]);
      setTotal(0);
      toast.success("All sessions cleared");
    } catch {
      toast.error("Failed to clear sessions");
    }
  };

  const filteredSessions = sessions.filter((s) => {
    if (filter === "all") return true;
    return (s.type ?? "playground") === filter;
  });

  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Chat History</h2>
          <p className="text-sm text-muted-foreground">
            Showing {filteredSessions.length} of {total} sessions
          </p>
        </div>
        {sessions.length > 0 && (
          <Dialog>
            <DialogTrigger className="inline-flex h-8 items-center justify-center rounded-lg px-3 text-xs font-medium bg-destructive text-white hover:bg-destructive/90">
              <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Clear All
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Clear all history?</DialogTitle>
                <DialogDescription>This will permanently delete all saved sessions.</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose className="inline-flex h-9 items-center justify-center rounded-lg px-4 text-sm font-medium transition-colors hover:bg-surface-hover">
                  Cancel
                </DialogClose>
                <Button variant="destructive" onClick={clearAll}>Delete All</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search conversations..."
            className="pl-9"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <div className="flex gap-1">
          {(["all", "playground", "benchmark"] as const).map((f) => (
            <Button
              key={f}
              variant={filter === f ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setFilter(f)}
              className="text-xs capitalize"
            >
              {f}
            </Button>
          ))}
        </div>
      </div>

      {/* Sessions List */}
      <div className="space-y-2">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : filteredSessions.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 gap-3">
              <Clock className="h-10 w-10 text-muted-foreground/30" />
              <div className="text-center">
                <p className="text-sm font-medium text-muted-foreground">
                  {search ? "No matching sessions" : "No sessions yet"}
                </p>
                <p className="text-xs text-muted-foreground/70 mt-1">
                  {search ? "Try a different search term" : "Your chat history will appear here"}
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          filteredSessions.map((session) => {
            const isExpanded = expandedId === session.id;
            return (
              <Card key={session.id} className={cn("transition-colors", isExpanded && "border-primary/30")}>
                <CardContent className="p-0">
                  {/* Session Header */}
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : session.id)}
                    className="flex w-full items-center gap-3 p-4 text-left hover:bg-surface-hover/50 transition-colors rounded-lg"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                      {(session.type ?? "playground") === "benchmark" ? (
                        <BarChart3 className="h-4 w-4 text-primary" />
                      ) : (
                        <MessageSquare className="h-4 w-4 text-primary" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-foreground truncate">
                          {session.title || "Untitled Session"}
                        </p>
                        <Badge variant="outline" className="text-[0.6rem] shrink-0">
                          {session.provider} / {session.model}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <MessageSquare className="h-3 w-3" /> {session._count?.messages ?? 0} messages
                        </span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {formatDate(session.createdAt)}
                        </span>
                      </div>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
                    )}
                  </button>

                  {/* Expanded Content */}
                  {isExpanded && (
                    <div className="border-t border-border px-4 py-3">
                      <div className="flex items-center justify-end gap-2 mb-3">
                        <Dialog>
                          <DialogTrigger className="inline-flex h-8 items-center justify-center rounded-lg px-3 text-xs font-medium text-destructive hover:bg-surface-hover">
                            <Trash2 className="mr-1.5 h-3 w-3" /> Delete
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Delete this session?</DialogTitle>
                              <DialogDescription>
                                This will permanently delete &ldquo;{session.title || "Untitled Session"}&rdquo;.
                              </DialogDescription>
                            </DialogHeader>
                            <DialogFooter>
                              <DialogClose className="inline-flex h-9 items-center justify-center rounded-lg px-4 text-sm font-medium transition-colors hover:bg-surface-hover">
                                Cancel
                              </DialogClose>
                              <Button variant="destructive" onClick={() => deleteSession(session.id)}>
                                Delete
                              </Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      </div>
                      <div className="rounded-lg bg-surface p-3 text-sm text-muted-foreground">
                        Session details would appear here with full message history.
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
