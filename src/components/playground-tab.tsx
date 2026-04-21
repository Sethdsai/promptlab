"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useChat } from "ai/react";
import {
  Send,
  Settings2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Loader2,
  Star,
  Copy,
  RotateCcw,
  Sparkles,
  Code2,
  BookOpen,
  Lightbulb,
  Compass,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { StreamingMessage } from "@/components/streaming-message";
import { cn, formatLatency, formatTokens } from "@/lib/utils";
import { SUPPORTED_PROVIDERS } from "@/lib/ai-providers";
import { toast } from "sonner";

const PROMPT_SUGGESTIONS = [
  { icon: Code2, label: "Code", text: "Write a TypeScript function that validates email addresses" },
  { icon: BookOpen, label: "Learn", text: "Explain quantum computing in simple terms" },
  { icon: Lightbulb, label: "Creative", text: "Write a short sci-fi story about time travel" },
  { icon: Compass, label: "Insight", text: "What are the latest trends in AI development?" },
];

export default function PlaygroundTab() {
  const [settingsOpen, setSettingsOpen] = useState(true);
  const [selectedProvider, setSelectedProvider] = useState<string>("");
  const [selectedModel, setSelectedModel] = useState<string>("");
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(2048);
  const [systemPrompt, setSystemPrompt] = useState("You are a helpful assistant.");
  const [responseMetas, setResponseMetas] = useState<Record<number, { latency: number; tokens: number }>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const startTimeRef = useRef<number>(0);

  const availableModels = selectedProvider
    ? SUPPORTED_PROVIDERS.find((p) => p.name.toLowerCase() === selectedProvider.toLowerCase())?.models ?? []
    : [];

  const { messages, input, handleInputChange, handleSubmit, isLoading, setMessages, error, reload, stop } =
    useChat({
      api: "/api/chat",
      body: {
        provider: selectedProvider,
        model: selectedModel,
        temperature,
        maxTokens,
        systemPrompt,
      },
      onFinish: (message, _options) => {
        const latency = Date.now() - startTimeRef.current;
        const idx = messages.length;
        setResponseMetas((prev) => ({
          ...prev,
          [idx]: { latency, tokens: 0 },
        }));
      },
      onError: (err) => {
        toast.error(err.message || "Failed to get response");
      },
    });

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProvider || !selectedModel) {
      toast.error("Please select a provider and model first");
      return;
    }
    startTimeRef.current = Date.now();
    handleSubmit(e);
  };

  const handleNewChat = () => {
    setMessages([]);
    setResponseMetas({});
    toast.success("New chat started");
  };

  const handleCopyMessage = (content: string) => {
    navigator.clipboard.writeText(content);
    toast.success("Copied to clipboard");
  };

  const handleRateMessage = (index: number, rating: number) => {
    toast.success(`Rated ${rating} stars`);
  };

  return (
    <div className="flex h-full gap-4 overflow-hidden">
      {/* Settings Panel */}
      <div
        className={cn(
          "flex shrink-0 flex-col overflow-hidden border-r border-border transition-all duration-200",
          settingsOpen ? "w-72" : "w-0"
        )}
      >
        {settingsOpen && (
          <div className="flex h-full w-72 flex-col gap-4 overflow-y-auto p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">Model Settings</h3>
              <Button variant="ghost" size="icon" onClick={() => setSettingsOpen(false)} className="h-7 w-7">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            {/* Provider */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">Provider</label>
              <Select value={selectedProvider} onValueChange={(v) => { setSelectedProvider(v); setSelectedModel(""); }}>
                <SelectTrigger>
                  <SelectValue placeholder="Select provider" />
                </SelectTrigger>
                <SelectContent>
                  {SUPPORTED_PROVIDERS.map((p) => (
                    <SelectItem key={p.name} value={p.name.toLowerCase()}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Model */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">Model</label>
              <Select value={selectedModel} onValueChange={setSelectedModel} disabled={!selectedProvider}>
                <SelectTrigger>
                  <SelectValue placeholder={selectedProvider ? "Select model" : "Select provider first"} />
                </SelectTrigger>
                <SelectContent>
                  {availableModels.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Temperature */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-muted-foreground">Temperature</label>
                <span className="text-xs text-muted-foreground">{temperature.toFixed(1)}</span>
              </div>
              <Slider
                value={[temperature]}
                onValueChange={([v]) => setTemperature(v)}
                min={0}
                max={2}
                step={0.1}
              />
              <p className="text-[0.65rem] text-muted-foreground/70">Lower = focused, Higher = creative</p>
            </div>

            {/* Max Tokens */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">Max Tokens</label>
              <Input
                type="number"
                value={maxTokens}
                onChange={(e) => setMaxTokens(Math.max(1, parseInt(e.target.value) || 1))}
                min={1}
                max={32768}
              />
            </div>

            {/* System Prompt */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">System Prompt</label>
              <Textarea
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                rows={3}
                placeholder="You are a helpful assistant..."
              />
            </div>

            <Button variant="ghost" size="sm" onClick={() => { setTemperature(0.7); setMaxTokens(2048); setSystemPrompt("You are a helpful assistant."); }}>
              <RotateCcw className="mr-1.5 h-3 w-3" /> Reset Defaults
            </Button>
          </div>
        )}
      </div>

      {/* Chat Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          {!settingsOpen && (
            <Button variant="ghost" size="icon" onClick={() => setSettingsOpen(true)} className="h-8 w-8">
              <Settings2 className="h-4 w-4" />
            </Button>
          )}
          <div className="flex items-center gap-2 flex-1 min-w-0">
            {selectedProvider && selectedModel ? (
              <>
                <Sparkles className="h-4 w-4 text-primary shrink-0" />
                <span className="text-sm font-medium text-foreground truncate">
                  {SUPPORTED_PROVIDERS.find((p) => p.name.toLowerCase() === selectedProvider)?.name} / {selectedModel}
                </span>
              </>
            ) : (
              <span className="text-sm text-muted-foreground">Select a model to begin</span>
            )}
          </div>
          <Button variant="ghost" size="sm" onClick={handleNewChat}>
            <Plus className="mr-1.5 h-3.5 w-3.5" /> New Chat
          </Button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-6">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
                <Sparkles className="h-8 w-8 text-primary" />
              </div>
              <div className="text-center">
                <h2 className="text-lg font-semibold text-foreground">Start a conversation</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Choose a model and begin testing
                </p>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 max-w-md w-full">
                {PROMPT_SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion.label}
                    onClick={() => handleInputChange({ target: { value: suggestion.text } } as React.ChangeEvent<HTMLInputElement>)}
                    className="flex items-start gap-3 rounded-lg border border-border p-3 text-left transition-colors hover:bg-surface-hover"
                  >
                    <suggestion.icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-foreground">{suggestion.label}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">{suggestion.text}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-4">
              {messages.map((message, idx) => {
                const isUser = message.role === "user";
                const meta = responseMetas[idx];
                return (
                  <div
                    key={message.id}
                    className={cn("flex gap-3", isUser ? "flex-row-reverse" : "flex-row")}
                  >
                    <div
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                        isUser ? "bg-primary" : "bg-surface"
                      )}
                    >
                      {isUser ? (
                        <span className="text-xs font-bold text-primary-foreground">U</span>
                      ) : (
                        <Sparkles className="h-4 w-4 text-primary" />
                      )}
                    </div>
                    <div className={cn("max-w-[80%] space-y-1.5", isUser ? "items-end" : "items-start")}>
                      <div
                        className={cn(
                          "rounded-2xl px-4 py-3",
                          isUser ? "bg-primary text-primary-foreground" : "bg-surface border border-border"
                        )}
                      >
                        {isUser ? (
                          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                        ) : (
                          <StreamingMessage
                            content={message.content}
                            isStreaming={isLoading && idx === messages.length - 1}
                          />
                        )}
                      </div>
                      {/* Meta info for assistant messages */}
                      {!isUser && meta && (
                        <div className="flex items-center gap-3 px-1">
                          <span className="text-[0.65rem] text-muted-foreground">
                            {formatLatency(meta.latency)}
                          </span>
                          {meta.tokens > 0 && (
                            <span className="text-[0.65rem] text-muted-foreground">
                              {formatTokens(meta.tokens)} tokens
                            </span>
                          )}
                          <div className="flex gap-0.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                onClick={() => handleRateMessage(idx, star)}
                                className="text-muted-foreground/40 hover:text-yellow-400 transition-colors"
                              >
                                <Star className="h-3 w-3" fill="currentColor" />
                              </button>
                            ))}
                          </div>
                          <button
                            onClick={() => handleCopyMessage(message.content)}
                            className="text-muted-foreground/40 hover:text-foreground transition-colors"
                          >
                            <Copy className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              {isLoading && messages[messages.length - 1]?.role === "user" && (
                <div className="flex gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface">
                    <Sparkles className="h-4 w-4 text-primary" />
                  </div>
                  <div className="bg-surface border border-border rounded-2xl px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-primary" />
                      <span className="text-sm text-muted-foreground">Thinking...</span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="border-t border-border p-4">
          <form onSubmit={onSubmit} className="mx-auto max-w-3xl">
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <Textarea
                  value={input}
                  onChange={handleInputChange}
                  placeholder="Ask anything..."
                  rows={1}
                  className="min-h-[44px] max-h-[200px] resize-none rounded-xl pr-12"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      onSubmit(e);
                    }
                  }}
                />
              </div>
              {isLoading ? (
                <Button type="button" variant="destructive" size="icon" onClick={stop} className="rounded-xl h-11 w-11">
                  <Trash2 className="h-4 w-4" />
                </Button>
              ) : (
                <Button type="submit" size="icon" disabled={!input.trim()} className="rounded-xl h-11 w-11">
                  <Send className="h-4 w-4" />
                </Button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
