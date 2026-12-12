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
} from "lucide-react";
export const navigation = [
  ["Home", "/"],
  ["Live News", "/news"],
  ["IPOs", "/ipos"],
  ["Corporate Filings", "/filings"],
  ["Economic Calendar", "/calendar"],
  ["Market Overview", "/markets"],
];
const tools = [
  ["Watchlist", "/watchlist"],
  ["Calculators", "/calculators"],
  ["Profile", "/profile"],
];
export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Filing Desk India home">
      <span className="brand-symbol">
        <svg
          width="23"
          height="23"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M5 19V9l7-5 7 5v10M5 14l7-5 7 5M5 19l7-5 7 5M12 4v10"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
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
  entries: { title: string; href: string; type: string }[];
}) {
  const [menu, setMenu] = useState(false),
    [dark, setDark] = useState(false),
    [query, setQuery] = useState("");
  const dialog = useRef<HTMLDialogElement>(null),
    input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function sync() {
      const pref = localStorage.getItem("desk-theme");
      const value =
        pref === "dark" ||
        (!pref && matchMedia("(prefers-color-scheme:dark)").matches);
      document.documentElement.dataset.theme = value ? "dark" : "light";
      setDark(value);
    }
    function key(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        dialog.current?.showModal();
        input.current?.focus();
      }
    }
    sync();
    const preference = matchMedia("(prefers-color-scheme:dark)");
    preference.addEventListener("change", sync);
    window.addEventListener("keydown", key);
    return () => {
      preference.removeEventListener("change", sync);
      window.removeEventListener("keydown", key);
    };
  }, []);
  const results = [...navigation, ...tools, ["Filing Desk Pro", "/premium"]]
    .map(([title, href]) => ({ title, href, type: "Section" }))
    .concat(entries)
    .filter((e) => e.title.toLowerCase().includes(query.toLowerCase()));
  function theme() {
    const next = !dark;
    localStorage.setItem("desk-theme", next ? "dark" : "light");
    document.documentElement.dataset.theme = next ? "dark" : "light";
    setDark(next);
  }
  return (
    <header className="site-header">
      <div className="width header-inner">
        <Brand />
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
          <details className="tools">
            <summary>
              Tools <ChevronDown size={12} />
            </summary>
            <div>
              {tools.map(([n, p]) => (
                <Link key={p} href={p}>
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
            <Search size={19} />
          </button>
          <button
            className="icon-button"
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            onClick={theme}
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <Link className="icon-button" aria-label="Profile" href="/profile">
            <UserRound size={19} />
          </Link>
          <Link href="/premium" className="pro-button">
            Filing Desk Pro <ArrowUpRight size={13} />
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
              <Link key={p} href={p} onClick={() => setMenu(false)}>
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
        aria-label="Search the desk"
      >
        <div className="search-head">
          <Search size={18} />
          <input
            ref={input}
            aria-label="Search sections and stories"
            placeholder="Search sections and stories…"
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
  );
}
