"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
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
} from "lucide-react";
export const navigation = [
  ["Home", "/"],
  ["Live News", "/news"],
  ["IPOs", "/ipos"],
  ["Filings", "/filings"],
  ["Calendar", "/calendar"],
  ["Markets", "/markets"],
  ["Watchlist", "/watchlist"],
];
const tools = [
  ["Research", "/research"],
  ["Calculators", "/calculators"],
  ["Profile", "/profile"],
];
export function Brand({ beta = false }: { beta?: boolean }) {
  return (
    <Link href="/" className="brand" aria-label="Filing Desk India home">
      <span className="brand-symbol">
        <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
          <path
            d="M2 37V21l9-6v22zm13 0V13l9-6v30zm13 0V6l9-6v37z"
            fill="currentColor"
          />
          <path d="M28 19l9-6v24h-9z" fill="#1eba95" />
        </svg>
      </span>
      <span>
        <strong>Filing Desk</strong>
        <small className={beta ? "with-beta" : undefined}>
          INDIA
          {beta && (
            <span
              className="beta-label"
              title="Filing Desk India is under active development"
            >
              Beta
            </span>
          )}
        </small>
      </span>
    </Link>
  );
}
export function Header({
  beta,
  active,
  entries,
}: {
  beta: boolean;
  active: string;
  entries: { title: string; href: string; type: string }[];
}) {
  const [menu, setMenu] = useState(false),
    [dark, setDark] = useState(false),
    [query, setQuery] = useState("");
  const dropdown = useRef<HTMLDetailsElement>(null);
  const dialog = useRef<HTMLDialogElement>(null),
    input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function sync() {
      let pref = null;
      try {
        pref = localStorage.getItem("desk-theme");
      } catch {}
      const value =
        pref === "dark" ||
        (!pref && matchMedia("(prefers-color-scheme:dark)").matches);
      document.documentElement.dataset.theme = value ? "dark" : "light";
      document.documentElement.dataset.ready = "true";
      setDark(value);
    }
    function closeTools(e: Event) {
      if (dropdown.current && !dropdown.current.contains(e.target as Node))
        dropdown.current.open = false;
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (dropdown.current) dropdown.current.open = false;
        setMenu(false);
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        dialog.current?.showModal();
        input.current?.focus();
      }
    }
    sync();
    const preference = matchMedia("(prefers-color-scheme:dark)");
    preference.addEventListener("change", sync);
    document.addEventListener("pointerdown", closeTools);
    window.addEventListener("keydown", key);
    return () => {
      preference.removeEventListener("change", sync);
      document.removeEventListener("pointerdown", closeTools);
      window.removeEventListener("keydown", key);
    };
  }, []);
  const results = [...navigation, ...tools, ["Filing Desk Pro", "/premium"]]
    .map(([title, href]) => ({ title, href, type: "Section" }))
    .concat(entries)
    .filter((e) =>
      (e.title + " " + e.type)
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
    )
    .slice(0, 40);
  function theme() {
    const next = !dark;
    try {
      localStorage.setItem("desk-theme", next ? "dark" : "light");
    } catch {}
    document.documentElement.dataset.theme = next ? "dark" : "light";
    setDark(next);
  }
  return (
    <>
      <header className="site-header">
        <div className="width header-inner">
          <Brand beta={beta} />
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
                Tools <ChevronDown size={12} />
              </summary>
              <div>
                {tools.map(([n, p]) => (
                  <Link
                    key={p}
                    href={p}
                    onClick={() => {
                      if (dropdown.current) dropdown.current.open = false;
                    }}
                  >
                    {p === "/profile" ? (
                      <UserRound size={16} />
                    ) : (
                      <Calculator size={16} />
                    )}{" "}
                    {n}
                  </Link>
                ))}
              </div>
            </details>
          </nav>
          <div className="header-actions">
            <button
              className="icon-button"
              aria-label="Search the desk"
              onClick={() => {
                setQuery("");
                dialog.current?.showModal();
                input.current?.focus();
              }}
            >
              <Search size={20} />
            </button>
            <button
              className="icon-button"
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              onClick={theme}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <Link className="icon-button" aria-label="Profile" href="/profile">
              <UserRound size={20} />
            </Link>
            <Link href="/premium" className="pro-button">
              <Crown size={16} /> Go Pro
            </Link>
            <button
              className="icon-button mobile-menu"
              aria-label={menu ? "Close navigation" : "Open navigation"}
              aria-expanded={menu}
              aria-controls="mobile-nav"
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {menu && (
          <nav
            className="mobile-nav"
            id="mobile-nav"
            aria-label="Mobile navigation"
          >
            {[...navigation, ...tools, ["Filing Desk Pro", "/premium"]].map(
              ([n, p]) => (
                <Link
                  key={p}
                  href={p}
                  aria-current={active === p ? "page" : undefined}
                  onClick={() => setMenu(false)}
                >
                  {n}
                  <ArrowUpRight size={14} />
                </Link>
              ),
            )}
          </nav>
        )}
        <dialog
          ref={dialog}
          className="search-dialog"
          onClick={(e) => {
            if (e.target === e.currentTarget) dialog.current?.close();
          }}
          aria-label="Search the desk"
        >
          <div className="search-head">
            <Search size={18} />
            <input
              ref={input}
              aria-label="Search sections and stories"
              placeholder="Search the desk…"
              onKeyDown={(e) => {
                if (e.key === "Enter" && results.length)
                  dialog.current
                    ?.querySelector<HTMLAnchorElement>(".search-results a")
                    ?.click();
              }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button
              className="icon-button"
              aria-label="Close search"
              onClick={() => dialog.current?.close()}
            >
              <X size={18} />
            </button>
          </div>
          <div className="search-results">
            {results.map((e) => (
              <Link
                key={e.href}
                href={e.href}
                onClick={() => dialog.current?.close()}
              >
                <span>
                  {e.title}
                  <small>{e.type}</small>
                </span>
                <ArrowUpRight size={15} />
              </Link>
            ))}
            {!results.length && <p>No matches found.</p>}
          </div>
        </dialog>
      </header>
      <nav className="quick-nav" aria-label="Quick navigation">
        {(
          [
            ["Home", "/", House],
            ["News", "/news", Newspaper],
            ["IPOs", "/ipos", ChartColumnIncreasing],
            ["Calendar", "/calendar", CalendarDays],
            ["Watchlist", "/watchlist", Bookmark],
          ] as const
        ).map(([n, p, Icon]) => (
          <Link
            key={p}
            href={p}
            aria-current={active === p ? "page" : undefined}
          >
            <Icon size={19} />
            {n}
          </Link>
        ))}
      </nav>
    </>
  );
}
