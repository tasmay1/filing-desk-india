"use client";
import Link from "next/link";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { useActionState, useState, useSyncExternalStore } from "react";
import { label, istTime, shortDate } from "@/lib/format";
import { personalAction } from "@/app/account/actions";
type Saved = {
  id: string;
  title: string;
  href: string;
  kind: "article" | "ipo" | "company";
};
const storageKey = "filing-desk-demo-saved";
function snapshot() {
  try {
    return localStorage.getItem(storageKey) || "[]";
  } catch {
    return "[]";
  }
}
function subscribe(callback: () => void) {
  window.addEventListener("desk-saved", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("desk-saved", callback);
    window.removeEventListener("storage", callback);
  };
}
function parse(raw: string): Saved[] {
  try {
    const values: unknown = JSON.parse(raw);
    return Array.isArray(values)
      ? values
          .filter(
            (v) =>
              v &&
              typeof v.id === "string" &&
              typeof v.title === "string" &&
              ["article", "ipo", "company"].includes(v.kind) &&
              typeof v.href === "string" &&
              /^\/(?:news\/|ipos\/|filings\?company=)/.test(v.href),
          )
          .slice(0, 500)
      : [];
  } catch {
    return [];
  }
}
function useSaved() {
  return parse(useSyncExternalStore(subscribe, snapshot, () => "[]"));
}
function store(items: Saved[]) {
  localStorage.setItem(storageKey, JSON.stringify(items.slice(-500)));
  window.dispatchEvent(new Event("desk-saved"));
}
export function Save({
  entry,
  demo = false,
  remove = false,
  compact = false,
}: {
  entry: Saved;
  demo?: boolean;
  remove?: boolean;
  compact?: boolean;
}) {
  const [state, action, pending] = useActionState(personalAction, {
      ok: false,
      message: "",
    }),
    [error, setError] = useState(""),
    items = useSaved();
  const saved = items.some((i) => i.id === entry.id && i.kind === entry.kind);
  function toggle() {
    try {
      const next = items.filter(
        (i) => i.id !== entry.id || i.kind !== entry.kind,
      );
      if (!saved) next.push(entry);
      store(next);
    } catch {
      setError("Browser storage is unavailable.");
    }
  }
  return (
    <div className={compact ? "save-compact" : "actions"}>
      {demo ? (
        <button
          onClick={toggle}
          aria-label={
            compact
              ? saved
                ? "Unsave " + entry.title
                : "Save " + entry.title
              : undefined
          }
          aria-pressed={saved}
          title={saved ? "Remove saved item" : "Save to this browser"}
        >
          {saved ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
          {!compact && (saved ? "Remove saved item" : "Save to this browser")}
        </button>
      ) : (
        <form action={action}>
          <input
            type="hidden"
            name="action"
            value={
              entry.kind === "article"
                ? remove
                  ? "remove_article"
                  : "save_article"
                : remove
                  ? "remove_ipo"
                  : "track_ipo"
            }
          />
          <input type="hidden" name="id" value={entry.id} />
          <button
            disabled={pending}
            aria-label={compact ? "Save " + entry.title : undefined}
            title={remove ? "Remove" : "Save to account"}
          >
            {state.ok ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
            {!compact &&
              (pending ? "Saving…" : remove ? "Remove" : "Save to account")}
          </button>
        </form>
      )}
      {(error || state.message) && (
        <span role="status">
          {error || state.message}
          {!state.ok && !demo && <Link href="/profile"> Sign in</Link>}
        </span>
      )}
    </div>
  );
}
export function CompanyForm({
  demo = false,
  symbol,
  exchange,
  initialSymbol,
}: {
  demo?: boolean;
  symbol?: string;
  exchange?: string;
  initialSymbol?: string;
}) {
  const [state, action, pending] = useActionState(personalAction, {
      ok: false,
      message: "",
    }),
    [message, setMessage] = useState("");
  function add(form: FormData) {
    const s = String(form.get("symbol")).trim().toUpperCase(),
      e = String(form.get("exchange"));
    if (!/^[A-Z0-9][A-Z0-9&._-]{0,39}$/.test(s)) {
      setMessage("Enter a valid exchange symbol.");
      return;
    }
    const item: Saved = {
      id: e + ":" + s,
      title: s,
      href: "/filings?company=" + encodeURIComponent(s),
      kind: "company",
    };
    try {
      store([...parse(snapshot()).filter((i) => i.id !== item.id), item]);
      setMessage("Added to this browser.");
    } catch {
      setMessage("Browser storage is unavailable.");
    }
  }
  return (
    <form className="form" action={demo ? add : action}>
      <input
        type="hidden"
        name="action"
        value={symbol ? "remove_company" : "add_company"}
      />
      {symbol ? (
        <>
          <input name="symbol" type="hidden" value={symbol} />
          <input name="exchange" type="hidden" value={exchange} />
        </>
      ) : (
        <>
          <label>
            Company symbol
            <input
              name="symbol"
              placeholder="e.g. RELIANCE"
              defaultValue={initialSymbol}
              required
              maxLength={40}
            />
          </label>
          <label>
            Exchange
            <select name="exchange">
              <option>NSE</option>
              <option>BSE</option>
            </select>
          </label>
        </>
      )}
      <button className="button primary" type="submit" disabled={pending}>
        {symbol ? "Remove company" : "Add company"}
      </button>
      <p role="status">{message || state.message}</p>
    </form>
  );
}
export function DemoSaved() {
  const items = useSaved();
  return (
    <div className="list">
      {items.length ? (
        items.map((item) => (
          <article key={item.kind + item.id}>
            <h3>
              <Link href={item.href}>{item.title}</Link>
            </h3>
            <p>
              {item.kind === "company"
                ? "Company · " + item.id.split(":")[0]
                : item.kind === "ipo"
                  ? "IPO"
                  : "Story"}
            </p>
            <Save demo entry={item} />
          </article>
        ))
      ) : (
        <p>Your saved list is empty. Save a story or IPO, or add a company.</p>
      )}
    </div>
  );
}
export function Preferences({
  name = "",
  preferences = {},
}: {
  name?: string;
  preferences?: import("@/lib/digest").PreferencesData;
}) {
  const [state, action, pending] = useActionState(personalAction, {
    ok: false,
    message: "",
  });
  return (
    <form className="form" action={action}>
      <input name="action" type="hidden" value="preferences" />
      <label>
        Display name
        <input name="name" defaultValue={name} maxLength={100} />
      </label>
      <fieldset>
        <legend>News interests</legend>
        {[
          "economy",
          "banking",
          "ipos",
          "corporate",
          "global_markets",
          "commodities",
          "mutual_funds",
          "quarterly_results",
          "rbi",
          "us_federal_reserve",
          "government_policies",
          "cryptocurrency",
          "corporate_actions",
          "indian_stock_market",
        ].map((c) => (
          <label key={c}>
            <span>
              <input
                name="categories"
                type="checkbox"
                value={c}
                defaultChecked={preferences.categories?.includes(c)}
              />{" "}
              {label(c)}
            </span>
          </label>
        ))}
      </fieldset>
      <label>
        <span>
          <input
            type="checkbox"
            name="breaking"
            defaultChecked={preferences.breaking}
          />{" "}
          Breaking news alerts
        </span>
      </label>
      <label>
        <span>
          <input
            type="checkbox"
            name="ipos"
            defaultChecked={preferences.ipos}
          />{" "}
          Tracked IPO reminders
        </span>
      </label>
      {(
        [
          ["disclosures", "Company filings for followed symbols"],
          ["briefing", "Daily briefing with category news and economic events"],
          ["newsletter", "I want the email newsletter when available"],
        ] as const
      ).map(([key, text]) => (
        <label key={key}>
          <span>
            <input
              type="checkbox"
              name={key}
              defaultChecked={preferences[key]}
            />{" "}
            {text}
          </span>
        </label>
      ))}
      <button className="button primary" type="submit" disabled={pending}>
        Save preferences
      </button>
      <p role="status">{state.message}</p>
      <p className="note">
        View alerts in Watchlist. Email and push delivery are off. Newsletter
        interest can be withdrawn here at any time.
      </p>
    </form>
  );
}
export function DeleteAccount() {
  const [state, action, pending] = useActionState(personalAction, {
    ok: false,
    message: "",
  });
  return (
    <form className="form" action={action}>
      <input name="action" type="hidden" value="delete_account" />
      <h2>Delete account</h2>
      <p>
        Permanently deletes your account, saved articles, watchlists, tracked
        IPOs and preferences. Type DELETE to confirm.
      </p>
      <label>
        Confirmation
        <input
          name="confirmation"
          autoComplete="off"
          required
          pattern="DELETE"
        />
      </label>
      <button type="submit" className="button" disabled={pending}>
        Permanently delete my account
      </button>
      <p role="status">{state.message}</p>
    </form>
  );
}

export function FollowCompany({
  symbol,
  demo,
}: {
  symbol: string;
  demo: boolean;
}) {
  return (
    <>
      <CompanyForm demo={demo} initialSymbol={symbol} />
      <Link className="link" href="/watchlist">
        Open watchlist
      </Link>
    </>
  );
}

const topicKey = "filing-desk-demo-topics";
function topicSnapshot() {
  try {
    return localStorage.getItem(topicKey) ?? "";
  } catch {
    return "";
  }
}
export function useLocalTopics() {
  return useSyncExternalStore(subscribe, topicSnapshot, () => "")
    .split(",")
    .filter((v) => /^[a-z_]{2,40}$/.test(v));
}
export function LocalProfile({ topics }: { topics: string[] }) {
  const selected = useLocalTopics(),
    items = useSaved(),
    [warning, setWarning] = useState("");
  function changeTopic(key: string) {
    const values = selected.includes(key)
      ? selected.filter((t) => t !== key)
      : [...selected, key];
    try {
      localStorage.setItem(topicKey, values.join(","));
      window.dispatchEvent(new Event("desk-saved"));
    } catch {
      setWarning("Browser storage is unavailable.");
    }
  }
  return (
    <section className="panel pad local-profile">
      <span className="tag">Demo · This browser only</span>
      <h2>Choose your news interests</h2>
      <p>
        Pick topics to build your feed. Your choices and saved items stay in
        this browser.
      </p>
      <div className="pills" role="group" aria-label="News interests">
        {topics.map((t) => (
          <button
            className="pill"
            key={t}
            aria-pressed={selected.includes(t)}
            onClick={() => changeTopic(t)}
          >
            {label(t)}
          </button>
        ))}
      </div>
      <p role="status">
        {warning ||
          (selected.length
            ? selected.length + " selected"
            : "All topics shown")}
      </p>
      <div className="actions">
        <Link href={selected.length ? "/news?feed=interests" : "/news"}>
          View my news
        </Link>
        <Link href="/watchlist">My watchlist ({items.length})</Link>
      </div>
    </section>
  );
}
export function CompanyUpdates({
  filings,
  symbols,
}: {
  filings: {
    id: string;
    title: string;
    company_name: string;
    symbol: string | null;
    announced_at: string;
  }[];
  symbols?: string[];
}) {
  const local = useSaved();
  const following =
    symbols ?? local.filter((i) => i.kind === "company").map((i) => i.title);
  const rows = filings
    .filter((f) => f.symbol && following.includes(f.symbol.toUpperCase()))
    .slice(0, 8);
  return (
    <section className="panel pad watch-updates">
      <h2>Filings from your companies</h2>
      <div className="list">
        {rows.map((f) => (
          <article key={f.id}>
            <h3>
              <Link href={"/filings/" + f.id}>{f.title}</Link>
            </h3>
            <p>
              {f.company_name} · {shortDate(f.announced_at, true)} ·{" "}
              {istTime(f.announced_at)} IST
            </p>
          </article>
        ))}
        {!rows.length && (
          <p>
            {following.length
              ? "No recent filings match your symbols."
              : "Add a company to see its latest disclosures here."}
          </p>
        )}
      </div>
      <div className="actions">
        <Link href="/filings">Browse filings</Link>
        <Link href="/ipos">Track an IPO</Link>
        <Link href="/news">Find a story</Link>
      </div>
    </section>
  );
}
