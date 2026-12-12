"use client";
import Link from "next/link";
import { useActionState, useState, useSyncExternalStore } from "react";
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
              v.href.startsWith("/") &&
              !v.href.startsWith("//"),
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
  localStorage.setItem(storageKey, JSON.stringify(items));
  window.dispatchEvent(new Event("desk-saved"));
}
export function Save({
  entry,
  demo = false,
  remove = false,
}: {
  entry: Saved;
  demo?: boolean;
  remove?: boolean;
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
    <div className="actions">
      {demo ? (
        <button onClick={toggle}>
          {saved ? "Remove saved item" : "Save to this browser"}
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
          <button disabled={pending}>
            {pending ? "Saving…" : remove ? "Remove" : "Save to account"}
          </button>
        </form>
      )}
      <span role="status">{error || state.message}</span>
    </div>
  );
}
export function CompanyForm({
  demo = false,
  symbol,
  exchange,
}: {
  demo?: boolean;
  symbol?: string;
  exchange?: string;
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
      <button className="button" type="submit" disabled={pending}>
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
            <p>{item.kind}</p>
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
  preferences?: { categories?: string[]; breaking?: boolean; ipos?: boolean };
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
        ].map((c) => (
          <label key={c}>
            <span>
              <input
                name="categories"
                type="checkbox"
                value={c}
                defaultChecked={preferences.categories?.includes(c)}
              />{" "}
              {c.replaceAll("_", " ")}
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
          IPO reminders
        </span>
      </label>
      <button className="button primary" type="submit" disabled={pending}>
        Save preferences
      </button>
      <p role="status">{state.message}</p>
      <p className="note">
        Preferences are saved to your account. Push delivery requires a
        configured notification service.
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
