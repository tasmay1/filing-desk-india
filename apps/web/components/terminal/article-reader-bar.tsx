"use client";

import { useEffect, useState } from "react";
import { Clock3, Type } from "lucide-react";
import { useLocalString, writeLocalValue } from "./use-storage";

type FontSize = "sm" | "md" | "lg";

export function ArticleReaderBar({ wordCount }: { wordCount: number }) {
  const [progress, setProgress] = useState(0);
  const rawFont = useLocalString("desk-article-font", "md");
  const fontSize: FontSize =
    rawFont === "sm" || rawFont === "lg" ? rawFont : "md";

  const readMinutes = Math.max(1, Math.ceil(wordCount / 200));

  useEffect(() => {
    document.documentElement.dataset.articleFont = fontSize;
  }, [fontSize]);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (max <= 0) {
        setProgress(100);
        return;
      }
      setProgress(
        Math.min(100, Math.max(0, Math.round((window.scrollY / max) * 100))),
      );
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div
        className="fd-reading-progress"
        role="progressbar"
        aria-label="Article reading progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
      >
        <div style={{ width: `${progress}%` }} />
      </div>
      <div className="fd-reader-controls">
        <span className="fd-badge" data-tone="neutral">
          <Clock3 size={11} aria-hidden="true" />
          <span>{readMinutes} min read</span>
        </span>
        <div
          className="fd-font-switcher"
          role="group"
          aria-label="Article font size"
        >
          <Type size={13} aria-hidden="true" />
          {(
            [
              ["sm", "A-"],
              ["md", "A"],
              ["lg", "A+"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={fontSize === id}
              onClick={() => writeLocalValue("desk-article-font", id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
