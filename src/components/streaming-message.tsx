'use client';

import { memo, useMemo, useCallback, useState, type CSSProperties, type ReactNode } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';

// ─── Partial Markdown Repair ───────────────────────────────────────────────
// During streaming, markdown can arrive incomplete (unclosed code blocks,
// unfinished lists, etc). This function patches the content so the renderer
// doesn't break.

function repairPartialMarkdown(content: string): string {
  let repaired = content;

  // Count unclosed fenced code blocks
  const codeBlockMatches = repaired.match(/```/g);
  if (codeBlockMatches && codeBlockMatches.length % 2 !== 0) {
    repaired += '\n```';
  }

  // Count unclosed inline code spans
  const inlineCodeMatches = repaired.match(/(?<!`)`(?!`)/g);
  if (inlineCodeMatches && inlineCodeMatches.length % 2 !== 0) {
    repaired += '`';
  }

  return repaired;
}

// ─── Code Block Copy Button ─────────────────────────────────────────────────

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [text]);

  return (
    <button
      onClick={handleCopy}
      className="absolute top-2 right-2 rounded-md bg-zinc-700/80 px-2 py-1 text-xs text-zinc-300
                 transition-colors hover:bg-zinc-600 hover:text-white"
      aria-label={copied ? 'Copied' : 'Copy code'}
      title={copied ? 'Copied!' : 'Copy code'}
    >
      {copied ? '✓ Copied' : 'Copy'}
    </button>
  );
}

// ─── Pre Block with Copy Button ─────────────────────────────────────────────

function CodeBlock({
  children,
  className,
  ...props
}: {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  node?: unknown;
}) {
  // Extract the code text for the copy button
  const codeText = typeof children === 'string' ? children : '';

  // Extract language from className (highlight.js adds "hljs language-xxx")
  const language = className?.replace(/hljs language-/, '').replace(/language-/, '') || '';

  return (
    <div className="group relative my-3 overflow-hidden rounded-lg border border-zinc-700/50 bg-zinc-900">
      {language && (
        <div className="flex items-center justify-between border-b border-zinc-700/50 bg-zinc-800/50 px-4 py-1.5">
          <span className="text-xs font-medium text-zinc-400">{language}</span>
        </div>
      )}
      <div className="relative">
        <pre className="overflow-x-auto p-4 text-sm leading-relaxed">
          <code className={className} {...props}>
            {children}
          </code>
        </pre>
        <CopyButton text={codeText} />
      </div>
    </div>
  );
}

// ─── Markdown Components Override ───────────────────────────────────────────

const markdownComponents = {
  // Override pre to add copy button wrapper
  pre: ({ children, ...props }: { children?: ReactNode; node?: unknown }) => {
    return <CodeBlock {...props}>{children}</CodeBlock>;
  },

  // Style inline code
  code: ({
    children,
    className,
    ...props
  }: {
    children?: ReactNode;
    className?: string;
    node?: unknown;
  }) => {
    // If it has a language class, it's a code block (handled by pre)
    if (className) {
      return (
        <code className={className} {...props}>
          {children}
        </code>
      );
    }
    // Inline code
    return (
      <code
        className="rounded-md bg-zinc-800 px-1.5 py-0.5 text-sm text-emerald-400"
        {...props}
      >
        {children}
      </code>
    );
  },

  // Style links
  a: ({ children, href, ...props }: { children?: ReactNode; href?: string; node?: unknown }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-emerald-400 underline decoration-emerald-400/30 underline-offset-2
                 transition-colors hover:text-emerald-300 hover:decoration-emerald-400/60"
      {...props}
    >
      {children}
    </a>
  ),

  // Style tables
  table: ({ children, ...props }: { children?: ReactNode; node?: unknown }) => (
    <div className="my-3 overflow-x-auto rounded-lg border border-zinc-700/50">
      <table className="w-full text-sm" {...props}>
        {children}
      </table>
    </div>
  ),

  th: ({ children, ...props }: { children?: ReactNode; node?: unknown }) => (
    <th
      className="border-b border-zinc-700/50 bg-zinc-800/50 px-4 py-2 text-left font-medium text-zinc-300"
      {...props}
    >
      {children}
    </th>
  ),

  td: ({ children, ...props }: { children?: ReactNode; node?: unknown }) => (
    <td className="border-b border-zinc-800 px-4 py-2 text-zinc-400" {...props}>
      {children}
    </td>
  ),

  // Style blockquotes
  blockquote: ({ children, ...props }: { children?: ReactNode; node?: unknown }) => (
    <blockquote
      className="my-3 border-l-2 border-emerald-500/50 pl-4 text-zinc-400 italic"
      {...props}
    >
      {children}
    </blockquote>
  ),

  // Style lists
  ul: ({ children, ...props }: { children?: ReactNode; node?: unknown }) => (
    <ul className="my-2 ml-4 list-disc space-y-1 text-zinc-300" {...props}>
      {children}
    </ul>
  ),

  ol: ({ children, ...props }: { children?: ReactNode; node?: unknown }) => (
    <ol className="my-2 ml-4 list-decimal space-y-1 text-zinc-300" {...props}>
      {children}
    </ol>
  ),

  // Style headings
  h1: ({ children, ...props }: { children?: ReactNode; node?: unknown }) => (
    <h1 className="mb-2 mt-4 text-2xl font-bold text-white" {...props}>
      {children}
    </h1>
  ),

  h2: ({ children, ...props }: { children?: ReactNode; node?: unknown }) => (
    <h2 className="mb-2 mt-3 text-xl font-bold text-white" {...props}>
      {children}
    </h2>
  ),

  h3: ({ children, ...props }: { children?: ReactNode; node?: unknown }) => (
    <h3 className="mb-1.5 mt-2 text-lg font-semibold text-white" {...props}>
      {children}
    </h3>
  ),

  // Style paragraphs
  p: ({ children, ...props }: { children?: ReactNode; node?: unknown }) => (
    <p className="mb-2 leading-7 text-zinc-300" {...props}>
      {children}
    </p>
  ),

  // Style horizontal rules
  hr: (props: { node?: unknown }) => (
    <hr className="my-4 border-zinc-700/50" {...props} />
  ),

  // Style strong/bold
  strong: ({ children, ...props }: { children?: ReactNode; node?: unknown }) => (
    <strong className="font-semibold text-white" {...props}>
      {children}
    </strong>
  ),
};

// ─── Typing Cursor Animation ────────────────────────────────────────────────

function TypingCursor() {
  return (
    <span
      className="typing-cursor ml-0.5 inline-block h-[1.1em] w-[2px] animate-pulse align-text-bottom bg-emerald-400"
      aria-hidden="true"
    />
  );
}

// ─── Streaming Message Component ────────────────────────────────────────────

interface StreamingMessageProps {
  /** The message content (may be partial during streaming) */
  content: string;
  /** Whether the message is currently streaming */
  isStreaming?: boolean;
  /** Optional additional CSS class */
  className?: string;
  /** Role of the message sender (for potential future styling) */
  role?: 'user' | 'assistant' | 'system';
}

/**
 * Optimized streaming message component for rendering AI responses.
 *
 * Features:
 * - React.memo with shallow comparison for render optimization
 * - Handles partial markdown during streaming (unclosed code blocks, etc.)
 * - Full markdown support via react-markdown + remark-gfm + rehype-highlight
 * - Code block copy button
 * - Typing cursor animation during streaming
 * - Memoized markdown rendering pipeline
 */
export const StreamingMessage = memo(function StreamingMessage({
  content,
  isStreaming = false,
  className = '',
}: StreamingMessageProps) {
  // Repair partial markdown for proper rendering during streaming
  const repairedContent = useMemo(
    () => (isStreaming ? repairPartialMarkdown(content) : content),
    [content, isStreaming]
  );

  // Memoize remark/rehype plugins to avoid recreation on each render
  const remarkPlugins = useMemo(() => [remarkGfm], []);
  const rehypePlugins = useMemo(() => [rehypeHighlight], []);

  // Don't render empty content
  if (!content && !isStreaming) {
    return null;
  }

  return (
    <div className={`streaming-message ${className}`}>
      {repairedContent ? (
        <div className="markdown-body text-sm leading-7">
          <Markdown
            remarkPlugins={remarkPlugins}
            rehypePlugins={rehypePlugins}
            components={markdownComponents}
          >
            {repairedContent}
          </Markdown>
        </div>
      ) : null}
      {isStreaming && <TypingCursor />}
    </div>
  );
});

export default StreamingMessage;
