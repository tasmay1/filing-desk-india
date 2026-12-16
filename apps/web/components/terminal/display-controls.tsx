"use client";

import { useEffect, useRef, useState } from "react";
import { SlidersHorizontal, Sun, Moon, Monitor, AlignJustify, Rows3 } from "lucide-react";
import type { ThemeMode, DensityMode } from "@filing-desk/shared";
import { useLocalString, writeLocalValue } from "./use-storage";

export function applyDisplayPrefs(theme: ThemeMode, density: DensityMode) {
  const root = document.documentElement;
  const resolvedDark =
    theme === "dark" ||
    (theme === "system" && matchMedia("(prefers-color-scheme:dark)").matches);
  root.dataset.theme = resolvedDark ? "dark" : "light";
  root.dataset.themeMode = theme;
  root.dataset.density = density;
  root.dataset.ready = "true";
  return resolvedDark;
}

export function readThemeMode(): ThemeMode {
  try {
    const t = localStorage.getItem("desk-theme");
    if (t === "dark" || t === "light" || t === "system") return t;
  } catch {}
  // Light by default; readers can choose dark or "match my device" themselves.
  return "light";
}

export function readDensityMode(): DensityMode {
  try {
    const d = localStorage.getItem("desk-density");
    if (d === "compact" || d === "comfortable") return d;
  } catch {}
  return "comfortable";
}

export function DisplayControls({
  onThemeResolved,
}: {
  onThemeResolved?: (dark: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const rawTheme = useLocalString("desk-theme", "light");
  const rawDensity = useLocalString("desk-density", "comfortable");
  const theme: ThemeMode =
    rawTheme === "dark" || rawTheme === "system" ? rawTheme : "light";
  const density: DensityMode =
    rawDensity === "compact" ? "compact" : "comfortable";
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    onThemeResolved?.(applyDisplayPrefs(theme, density));
  }, [theme, density, onThemeResolved]);

  useEffect(() => {
    const onOutside = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  function selectTheme(next: ThemeMode) {
    writeLocalValue("desk-theme", next);
    window.dispatchEvent(new Event("desk-display-change"));
  }

  function selectDensity(next: DensityMode) {
    writeLocalValue("desk-density", next);
    window.dispatchEvent(new Event("desk-display-change"));
  }

  return (
    <div className="fd-display-wrap" ref={ref}>
      <button
        type="button"
        className="icon-button"
        aria-label="Display preferences"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((v) => !v)}
        title="Theme and density preferences"
      >
        <SlidersHorizontal size={17} />
      </button>
      {open && (
        <div className="fd-display-menu" role="dialog" aria-label="Display settings">
          <div className="fd-display-group">
            <span className="fd-display-label">Theme</span>
            <div className="fd-segmented" role="group" aria-label="Color theme">
              {(
                [
                  ["light", "Light", Sun],
                  ["dark", "Dark", Moon],
                  ["system", "System", Monitor],
                ] as const
              ).map(([id, text, Icon]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={theme === id}
                  onClick={() => selectTheme(id)}
                >
                  <Icon size={13} aria-hidden="true" />
                  <span>{text}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="fd-display-group">
            <span className="fd-display-label">Density</span>
            <div className="fd-segmented" role="group" aria-label="Layout density">
              {(
                [
                  ["comfortable", "Comfortable", Rows3],
                  ["compact", "Compact", AlignJustify],
                ] as const
              ).map(([id, text, Icon]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={density === id}
                  onClick={() => selectDensity(id)}
                >
                  <Icon size={13} aria-hidden="true" />
                  <span>{text}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
