"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  Moon,
  Sun,
  Menu,
  X,
  ArrowUpRight,
  ChevronDown,
  UserRound,
  Crown,
  Bookmark,
  Calculator,
  House,
  Newspaper,
  CalendarDays,
  ChartColumnIncreasing,
  Bell,
  Radar,
  Building2,
  BookOpenText,
  Scale,
  Briefcase,
  Settings,
  LayoutDashboard,
  Clock3,
} from "lucide-react";
import {
  DisplayControls,
  applyDisplayPrefs,
  readDensityMode,
  readThemeMode,
} from "./terminal/display-controls";

export const navigation: [string, string][] = [
  ["Home", "/"],
  ["Markets", "/markets"],
  ["News", "/news"],
  ["IPOs", "/ipos"],
  ["Filings", "/filings"],
  ["Calendar", "/calendar"],
  ["My Desk", "/my-desk"],
];

export const secondaryNavigation: [string, string, string][] = [
  ["Filing Radar", "/filings?view=radar", "radar"],
  ["Company Intelligence", "/companies", "company"],
  ["Research", "/research", "research"],
  ["Calculators", "/calculators", "calculator"],
  ["Valuation Lab", "/valuation-lab", "valuation"],
  ["Financial Dictionary", "/dictionary", "dictionary"],
  ["Portfolio", "/portfolio", "portfolio"],
  ["Watchlist", "/watchlist", "watchlist"],
  ["Settings", "/profile", "settings"],
];

const RECENT_KEY = "desk-recent-searches";
const SUGGESTIONS = ["Nifty 50", "RBI", "IPO", "SIP", "Valuation", "Filings"];

export type SearchEntry = {
  title: string;
  href: string;
  type: string;
};

function readRecent(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr)
      ? arr.filter((v): v is string => typeof v === "string").slice(0, 6)
      : [];
  } catch {
    return [];
  }
}

function saveRecent(term: string) {
  const clean = term.trim();
  if (!clean) return;
  try {
    const next = [clean, ...readRecent().filter((t) => t !== clean)].slice(0, 6);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {}
}

function toolIcon(kind: string) {
  switch (kind) {
    case "radar":
      return <Radar size={15} aria-hidden="true" />;
    case "company":
      return <Building2 size={15} aria-hidden="true" />;
    case "research":
      return <BookOpenText size={15} aria-hidden="true" />;
    case "valuation":
      return <Scale size={15} aria-hidden="true" />;
    case "dictionary":
      return <BookOpenText size={15} aria-hidden="true" />;
    case "portfolio":
      return <Briefcase size={15} aria-hidden="true" />;
    case "watchlist":
      return <Bookmark size={15} aria-hidden="true" />;
    case "settings":
      return <Settings size={15} aria-hidden="true" />;
    default:
      return <Calculator size={15} aria-hidden="true" />;
  }
}

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Filing Desk India home">
      <span className="brand-symbol">
        <svg viewBox="0 0 40 40" width="36" height="36" aria-hidden="true">
          <path
            d="M2 37V21l9-6v22zm13 0V13l9-6v30zm13 0V6l9-6v37z"
            fill="currentColor"
          />
          <path d="M28 19l9-6v24h-9z" fill="var(--accent-primary)" />
        </svg>
      </span>
      <span>
        <strong>Filing Desk</strong>
        <small>INDIA</small>
      </span>
    </Link>
  );
}

export function Header({
  active,
  entries,
}: {
  active: string;
  entries: SearchEntry[];
}) {
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const [dark, setDark] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const [recent, setRecent] = useState<string[]>([]);
  const [profileOpen, setProfileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const dropdown = useRef<HTMLDetailsElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const openSearch = useCallback(() => {
    setQuery("");
    setActiveIdx(0);
    setRecent(readRecent());
    dialog.current?.showModal();
    requestAnimationFrame(() => input.current?.focus());
  }, []);

  useEffect(() => {
    function sync() {
      const resolvedDark = applyDisplayPrefs(readThemeMode(), readDensityMode());
      setDark(resolvedDark);
    }
    function syncUnread() {
      try {
        const readIds = JSON.parse(localStorage.getItem("desk-updates-read") || "[]");
        const readCount = Array.isArray(readIds) ? readIds.length : 0;
        const total = entries.filter((e) =>
          /^(News|Demo story|Filing|Demo filing|IPO|Demo IPO)/.test(e.type),
        ).length;
        setUnreadCount(Math.max(0, Math.min(9, total - readCount)));
      } catch {
        setUnreadCount(0);
      }
    }
    function closeMenus(e: Event) {
      if (dropdown.current && !dropdown.current.contains(e.target as Node))
        dropdown.current.open = false;
      if (profileRef.current && !profileRef.current.contains(e.target as Node))
        setProfileOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (dropdown.current) dropdown.current.open = false;
        setProfileOpen(false);
        setMenu(false);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearch();
        return;
      }
      if (
        e.key === "/" &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !dialog.current?.open
      ) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        const editable = (e.target as HTMLElement | null)?.isContentEditable;
        if (tag && ["INPUT", "TEXTAREA", "SELECT"].includes(tag)) return;
        if (editable) return;
        e.preventDefault();
        openSearch();
      }
    }

    sync();
    syncUnread();
    const preference = matchMedia("(prefers-color-scheme:dark)");
    preference.addEventListener("change", sync);
    window.addEventListener("desk-display-change", sync);
    window.addEventListener("desk-updates-read", syncUnread);
    document.addEventListener("pointerdown", closeMenus);
    window.addEventListener("keydown", onKey);
    return () => {
      preference.removeEventListener("change", sync);
      window.removeEventListener("desk-display-change", sync);
      window.removeEventListener("desk-updates-read", syncUnread);
      document.removeEventListener("pointerdown", closeMenus);
      window.removeEventListener("keydown", onKey);
    };
  }, [entries, openSearch]);

  const allEntries = useMemo(() => {
    const navItems: SearchEntry[] = [
      ...navigation.map(([title, href]) => ({ title, href, type: "Section" })),
      ...secondaryNavigation.map(([title, href]) => ({
        title,
        href,
        type: "Tool",
      })),
      { title: "Morning Desk", href: "/morning-desk", type: "Section" },
      { title: "Updates Centre", href: "/updates", type: "Section" },
      { title: "Filing Desk Pro", href: "/premium", type: "Section" },
    ];
    return [...navItems, ...entries];
  }, [entries]);

  const results = useMemo(() => {
    const q = query.toLowerCase().trim();
    const list = allEntries.filter((e) =>
      (e.title + " " + e.type).toLowerCase().includes(q),
    );
    return list.slice(0, 40);
  }, [allEntries, query]);

  const grouped = useMemo(() => {
    const groups = new Map<string, SearchEntry[]>();
    for (const item of results) {
      const baseType = item.type.split(" · ")[0];
      const list = groups.get(baseType) ?? [];
      list.push(item);
      groups.set(baseType, list);
    }
    return [...groups.entries()];
  }, [results]);

  function toggleQuickTheme() {
    const nextDark = !dark;
    try {
      localStorage.setItem("desk-theme", nextDark ? "dark" : "light");
    } catch {}
    applyDisplayPrefs(nextDark ? "dark" : "light", readDensityMode());
    setDark(nextDark);
    window.dispatchEvent(new Event("desk-display-change"));
  }

  function navigateResult(entry: SearchEntry) {
    if (query.trim()) saveRecent(query);
    dialog.current?.close();
    router.push(entry.href);
  }

  return (
    <>
      <header className="site-header fd-header">
        <div className="width header-inner">
          <div className="fd-header-left">
            <Brand />
            <span className="fd-tagline-pill" aria-hidden="true">
              Financial Markets. Simplified.
            </span>
          </div>

          <nav className="desktop-nav" aria-label="Main navigation">
            {navigation.map(([name, path]) => (
              <Link
                key={path}
                href={path}
                aria-current={active === path ? "page" : undefined}
              >
                {name}
              </Link>
            ))}
            <details className="tools" ref={dropdown}>
              <summary>
                Tools <ChevronDown size={13} aria-hidden="true" />
              </summary>
              <div className="fd-tools-menu">
                {secondaryNavigation.map(([n, p, kind]) => (
                  <Link
                    key={p}
                    href={p}
                    onClick={() => {
                      if (dropdown.current) dropdown.current.open = false;
                    }}
                  >
                    {toolIcon(kind)}
                    <span>{n}</span>
                  </Link>
                ))}
              </div>
            </details>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="fd-search-trigger"
              aria-label="Search the desk"
              onClick={openSearch}
            >
              <Search size={16} aria-hidden="true" />
              <span className="fd-search-placeholder">Search…</span>
              <kbd className="fd-kbd" aria-hidden="true">
                Ctrl K
              </kbd>
            </button>

            <Link
              href="/updates"
              className="icon-button fd-bell-btn"
              aria-label="Updates Centre"
              title="Updates Centre"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="fd-bell-badge" aria-label={`${unreadCount} updates`}>
                  {unreadCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              className="icon-button"
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              onClick={toggleQuickTheme}
              title={dark ? "Switch to light mode" : "Switch to dark mode"}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <DisplayControls onThemeResolved={setDark} />

            <div className="fd-profile-wrap" ref={profileRef}>
              <button
                type="button"
                className="icon-button"
                aria-label="Profile"
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                onClick={() => setProfileOpen((v) => !v)}
              >
                <UserRound size={18} />
              </button>
              {profileOpen && (
                <div className="fd-profile-menu" role="menu" aria-label="Account menu">
                  <Link href="/my-desk" role="menuitem" onClick={() => setProfileOpen(false)}>
                    <LayoutDashboard size={14} /> My Desk
                  </Link>
                  <Link href="/watchlist" role="menuitem" onClick={() => setProfileOpen(false)}>
                    <Bookmark size={14} /> Watchlist
                  </Link>
                  <Link href="/portfolio" role="menuitem" onClick={() => setProfileOpen(false)}>
                    <Briefcase size={14} /> Portfolio
                  </Link>
                  <Link href="/profile" role="menuitem" onClick={() => setProfileOpen(false)}>
                    <Settings size={14} /> Account &amp; Settings
                  </Link>
                  <Link href="/premium" role="menuitem" onClick={() => setProfileOpen(false)}>
                    <Crown size={14} /> Filing Desk Pro
                  </Link>
                </div>
              )}
            </div>

            <Link href="/premium" className="pro-button">
              <Crown size={15} /> Membership
            </Link>

            <button
              type="button"
              className="icon-button mobile-menu"
              aria-label={menu ? "Close navigation" : "Open navigation"}
              aria-expanded={menu}
              aria-controls="mobile-nav"
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        <nav className="fd-secondary-rail" aria-label="Secondary navigation">
          <div className="width fd-secondary-inner">
            <Link href="/morning-desk" className={active === "/morning-desk" ? "is-active" : undefined}>
              Morning Desk
            </Link>
            {secondaryNavigation.map(([n, p]) => (
              <Link
                key={p}
                href={p}
                className={active === p ? "is-active" : undefined}
              >
                {n}
              </Link>
            ))}
          </div>
        </nav>

        {menu && (
          <nav
            className="mobile-nav"
            id="mobile-nav"
            aria-label="Mobile navigation"
          >
            <div className="fd-mobile-group">
              <small>Terminal</small>
              {navigation.map(([n, p]) => (
                <Link
                  key={p}
                  href={p}
                  aria-current={active === p ? "page" : undefined}
                  onClick={() => setMenu(false)}
                >
                  <span>{n}</span>
                  <ArrowUpRight size={14} />
                </Link>
              ))}
              <Link
                href="/morning-desk"
                aria-current={active === "/morning-desk" ? "page" : undefined}
                onClick={() => setMenu(false)}
              >
                <span>Morning Desk</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>
            <div className="fd-mobile-group">
              <small>Intelligence &amp; Tools</small>
              {secondaryNavigation.map(([n, p]) => (
                <Link
                  key={p}
                  href={p}
                  aria-current={active === p ? "page" : undefined}
                  onClick={() => setMenu(false)}
                >
                  <span>{n}</span>
                  <ArrowUpRight size={14} />
                </Link>
              ))}
              <Link href="/premium" onClick={() => setMenu(false)}>
                <span>Filing Desk Pro</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </nav>
        )}

        <dialog
          ref={dialog}
          className="search-dialog fd-command-palette"
          onClick={(e) => {
            if (e.target === e.currentTarget) dialog.current?.close();
          }}
          aria-label="Search the desk"
        >
          <div className="search-head">
            <Search size={17} aria-hidden="true" />
            <input
              ref={input}
              aria-label="Search sections, companies, IPOs, filings, and terms"
              placeholder="Search companies, symbols, IPOs, filings, news, calculators…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIdx(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setActiveIdx((i) => Math.min(results.length - 1, i + 1));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setActiveIdx((i) => Math.max(0, i - 1));
                } else if (e.key === "Enter" && results[activeIdx]) {
                  e.preventDefault();
                  navigateResult(results[activeIdx]);
                }
              }}
            />
            <kbd className="fd-kbd">Esc</kbd>
            <button
              type="button"
              className="icon-button"
              aria-label="Close search"
              onClick={() => dialog.current?.close()}
            >
              <X size={17} />
            </button>
          </div>

          {!query.trim() && (
            <div className="fd-search-hints">
              {recent.length > 0 && (
                <div className="fd-hint-row">
                  <span>
                    <Clock3 size={12} aria-hidden="true" /> Recent
                  </span>
                  <div className="fd-hint-chips">
                    {recent.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => {
                          setQuery(term);
                          setActiveIdx(0);
                        }}
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="fd-hint-row">
                <span>Suggestions</span>
                <div className="fd-hint-chips">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setQuery(s);
                        setActiveIdx(0);
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="search-results">
            {grouped.map(([groupName, groupItems]) => (
              <div key={groupName} className="fd-search-group">
                <div className="fd-search-group-title">{groupName}</div>
                {groupItems.map((e) => {
                  const idx = results.indexOf(e);
                  return (
                    <Link
                      key={e.href + "::" + e.title}
                      href={e.href}
                      className={idx === activeIdx ? "is-focused" : undefined}
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => {
                        if (query.trim()) saveRecent(query);
                        dialog.current?.close();
                      }}
                    >
                      <span>
                        {e.title}
                        <small>{e.type}</small>
                      </span>
                      <ArrowUpRight size={14} />
                    </Link>
                  );
                })}
              </div>
            ))}
            {!results.length && <p>No matches found for &ldquo;{query}&rdquo;.</p>}
          </div>
        </dialog>
      </header>

      <nav className="quick-nav" aria-label="Quick navigation">
        {(
          [
            ["Home", "/", House],
            ["Markets", "/markets", ChartColumnIncreasing],
            ["News", "/news", Newspaper],
            ["IPOs", "/ipos", CalendarDays],
            ["My Desk", "/my-desk", LayoutDashboard],
          ] as const
        ).map(([n, p, Icon]) => (
          <Link
            key={p}
            href={p}
            aria-current={active === p ? "page" : undefined}
          >
            <Icon size={18} />
            <span>{n}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
