"use client";

import ReactMarkdown from "react-markdown";
import { cn } from "@/lib/utils";

const variantClasses = {
  default: "prose-sm dark:prose-invert",
  muted: "prose-sm dark:prose-invert text-muted-foreground",
  invert: "prose-sm prose-invert text-primary-foreground",
} as const;

export type AiMarkdownVariant = keyof typeof variantClasses;

interface AiMarkdownProps {
  content: string;
  variant?: AiMarkdownVariant;
  className?: string;
}

export function AiMarkdown({ content, variant = "default", className }: AiMarkdownProps) {
  if (!content.trim()) return null;

  return (
    <div
      className={cn(
        "prose max-w-none text-foreground leading-relaxed",
        "[&>*:first-child]:mt-0 [&>*:last-child]:mb-0",
        "[&_ul]:my-2 [&_ol]:my-2 [&_p]:my-1.5",
        "[&_h2]:mt-3 [&_h2]:mb-1.5 [&_h3]:mt-2 [&_h3]:mb-1",
        "[&_code]:rounded [&_code]:bg-background/60 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[0.85em]",
        "[&_pre]:my-2 [&_pre]:rounded-lg [&_pre]:bg-background/80 [&_pre]:p-3",
        variantClasses[variant],
        className
      )}
    >
      <ReactMarkdown
        components={{
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary underline underline-offset-2"
            >
              {children}
            </a>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
