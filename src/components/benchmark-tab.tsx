"use client";

import React, { useState, useCallback } from "react";
import {
  Plus,
  Trash2,
  Play,
  Save,
  Zap,
  Loader2,
  Clock,
  Coins,
  AlertCircle,
  Copy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { cn, formatLatency, formatTokens } from "@/lib/utils";
import { SUPPORTED_PROVIDERS } from "@/lib/ai-providers";
import { toast } from "sonner";

interface BenchmarkConfig {
  id: string;
  label: string;
  provider: string;
  model: string;
  temperature: number;
  maxTokens: number;
}

interface BenchmarkResult {
  provider: string;
  model: string;
  label: string;
  response: string;
  tokensUsed: number;
  latencyMs: number;
  firstTokenMs?: number;
  error?: string;
}

const DEFAULT_CONFIG: BenchmarkConfig = {
  id: "1",
  label: "Config 1",
  provider: "",
  model: "",
  temperature: 0.7,
  maxTokens: 2048,
};

export default function BenchmarkTab() {
  const [prompt, setPrompt] = useState("");
  const [configs, setConfigs] = useState<BenchmarkConfig[]>([
    { ...DEFAULT_CONFIG, id: "1" },
    { ...DEFAULT_CONFIG, id: "2", label: "Config 2" },
  ]);
  const [results, setResults] = useState<BenchmarkResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [saved, setSaved] = useState(false);

  const addConfig = () => {
    setConfigs((prev) => [
      ...prev,
      {
        ...DEFAULT_CONFIG,
        id: String(Date.now()),
        label: `Config ${prev.length + 1}`,
      },
    ]);
  };

  const removeConfig = (id: string) => {
    setConfigs((prev) => prev.filter((c) => c.id !== id));
  };

  const updateConfig = (id: string, updates: Partial<BenchmarkConfig>) => {
    setConfigs((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
  };

  const runBenchmark = async () => {
    if (!prompt.trim()) {
      toast.error("Please enter a test prompt");
      return;
    }

    const validConfigs = configs.filter((c) => c.provider && c.model);
    if (validConfigs.length === 0) {
      toast.error("Please select at least one provider and model");
      return;
    }

    setIsRunning(true);
    setResults([]);
    setSaved(false);

    const benchmarkResults: BenchmarkResult[] = [];

    try {
      const promises = validConfigs.map(async (config) => {
        const start = Date.now();
        try {
          const res = await fetch("/api/benchmark", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              prompt,
              providers: [{ provider: config.provider, model: config.model }],
              temperature: config.temperature,
              maxTokens: config.maxTokens,
            }),
          });

          const data = await res.json();
          const result = data.results?.[0];

          return {
            provider: config.provider,
            model: config.model,
            label: config.label,
            response: result?.response ?? "No response",
            tokensUsed: result?.tokensUsed ?? 0,
            latencyMs: result?.latencyMs ?? Date.now() - start,
            firstTokenMs: result?.firstTokenMs,
          };
        } catch (err) {
          return {
            provider: config.provider,
            model: config.model,
            label: config.label,
            response: "",
            tokensUsed: 0,
            latencyMs: Date.now() - start,
            error: err instanceof Error ? err.message : "Unknown error",
          };
        }
      });

      const allResults = await Promise.all(promises);
      benchmarkResults.push(...allResults);
      setResults(benchmarkResults);
      toast.success(`Benchmark complete — ${validConfigs.length} models tested`);
    } catch (err) {
      toast.error("Benchmark failed");
    } finally {
      setIsRunning(false);
    }
  };

  const saveResults = () => {
    setSaved(true);
    toast.success("Benchmark results saved");
  };

  const sortedResults = [...results].sort((a, b) => a.latencyMs - b.latencyMs);
  const maxLatency = Math.max(...results.map((r) => r.latencyMs), 1);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Prompt Input */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Test Prompt</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Enter the prompt to test across all models..."
            rows={3}
          />
        </CardContent>
      </Card>

      {/* Model Configurations */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Models to Test</CardTitle>
            <Button variant="outline" size="sm" onClick={addConfig}>
              <Plus className="mr-1.5 h-3.5 w-3.5" /> Add Model
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {configs.map((config) => {
            const provider = SUPPORTED_PROVIDERS.find(
              (p) => p.name.toLowerCase() === config.provider.toLowerCase()
            );
            const models = provider?.models ?? [];

            return (
              <div key={config.id} className="flex items-start gap-2 rounded-lg border border-border p-3">
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <div className="space-y-1">
                    <label className="text-[0.65rem] font-medium text-muted-foreground">Label</label>
                    <Input
                      value={config.label}
                      onChange={(e) => updateConfig(config.id, { label: e.target.value })}
                      className="h-8 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[0.65rem] font-medium text-muted-foreground">Provider</label>
                    <Select
                      value={config.provider}
                      onValueChange={(v) => updateConfig(config.id, { provider: v, model: "" })}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue placeholder="Provider" />
                      </SelectTrigger>
                      <SelectContent>
                        {SUPPORTED_PROVIDERS.map((p) => (
                          <SelectItem key={p.name} value={p.name.toLowerCase()} className="text-xs">
                            {p.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[0.65rem] font-medium text-muted-foreground">Model</label>
                    <Select
                      value={config.model}
                      onValueChange={(v) => updateConfig(config.id, { model: v })}
                      disabled={!config.provider}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue placeholder="Model" />
                      </SelectTrigger>
                      <SelectContent>
                        {models.map((m) => (
                          <SelectItem key={m.id} value={m.id} className="text-xs">
                            {m.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                      onClick={() => removeConfig(config.id)}
                      disabled={configs.length <= 1}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex items-center gap-3">
        <Button onClick={runBenchmark} disabled={isRunning} className="min-w-[160px]">
          {isRunning ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Running...
            </>
          ) : (
            <>
              <Play className="mr-2 h-4 w-4" /> Run Benchmark
            </>
          )}
        </Button>
        {results.length > 0 && (
          <Button variant="outline" onClick={saveResults} disabled={saved}>
            <Save className="mr-2 h-4 w-4" /> {saved ? "Saved" : "Save Results"}
          </Button>
        )}
        {results.length > 0 && (
          <span className="text-sm text-muted-foreground">
            {results.length} model{results.length > 1 ? "s" : ""} tested
          </span>
        )}
      </div>

      {/* Latency Comparison Chart */}
      {sortedResults.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Latency Comparison</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {sortedResults.map((r, idx) => {
              const pct = (r.latencyMs / maxLatency) * 100;
              const isFastest = idx === 0 && !r.error;
              return (
                <div key={r.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground">
                        {SUPPORTED_PROVIDERS.find((p) => p.name.toLowerCase() === r.provider)?.name ?? r.provider}
                      </span>
                      <span className="text-muted-foreground">/</span>
                      <span className="text-muted-foreground">{r.model}</span>
                      {isFastest && (
                        <Badge variant="success" className="text-[0.6rem] px-1.5 py-0">
                          <Zap className="mr-0.5 h-2.5 w-2.5" /> Fastest
                        </Badge>
                      )}
                    </div>
                    <span className="font-mono text-muted-foreground">{formatLatency(r.latencyMs)}</span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-surface overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-500",
                        isFastest ? "bg-green-500" : pct > 70 ? "bg-red-500/70" : "bg-amber-500/70"
                      )}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Results Grid */}
      {results.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {results.map((r) => (
            <Card key={r.label} className={cn(r.error && "border-destructive/50")}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm">
                    {SUPPORTED_PROVIDERS.find((p) => p.name.toLowerCase() === r.provider)?.name ?? r.provider}
                    <span className="text-muted-foreground font-normal"> / {r.model}</span>
                  </CardTitle>
                  {!r.error && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => { navigator.clipboard.writeText(r.response); toast.success("Copied"); }}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {r.error ? (
                  <div className="flex items-center gap-2 text-destructive">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span className="text-sm">{r.error}</span>
                  </div>
                ) : (
                  <>
                    <p className="text-sm text-foreground line-clamp-4 mb-3">{r.response}</p>
                    <div className="flex items-center gap-4 text-[0.65rem] text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {formatLatency(r.latencyMs)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Coins className="h-3 w-3" /> {formatTokens(r.tokensUsed)} tokens
                      </span>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
