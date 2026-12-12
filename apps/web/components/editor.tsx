"use client";
import { useActionState, useState } from "react";
import type { Field } from "@/lib/editor";
import { saveContent, saveSettings } from "@/app/admin/actions";
export function Editor({
  type,
  fields,
  sources,
  record = {},
}: {
  type: string;
  fields: Field[];
  sources: { id: string; name: string; authorization_status: string }[];
  record?: Record<string, unknown>;
}) {
  const [state, action, pending] = useActionState(saveContent, {
    ok: false,
    message: "",
  });
  return (
    <form className="form" action={action}>
      <input name="type" type="hidden" value={type} />
      <input name="id" type="hidden" value={String(record.id ?? "")} />
      <input
        name="version"
        type="hidden"
        value={String(record.updated_at ?? "")}
      />
      {fields.map((f) => {
        let value = record[f.key];
        if (f.type === "json" && value != null)
          value = JSON.stringify(value, null, 2);
        if (f.type === "datetime-local" && typeof value === "string")
          value = value.slice(0, 16);
        return (
          <label key={f.key}>
            {f.name}
            {f.required ? " *" : ""}
            {f.key === "source_id" &&
            sources.length &&
            (!value || sources.some((s) => s.id === value)) ? (
              <select name={f.key} required defaultValue={String(value ?? "")}>
                <option value="">Choose a source</option>
                {sources.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} · {s.authorization_status}
                  </option>
                ))}
              </select>
            ) : f.type === "checkbox" ? (
              <input
                name={f.key}
                type="checkbox"
                defaultChecked={value === true}
              />
            ) : f.type === "select" ? (
              <select
                name={f.key}
                defaultValue={String(value ?? f.options?.[0])}
              >
                {f.options?.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            ) : ["textarea", "json"].includes(f.type) ? (
              <textarea
                name={f.key}
                defaultValue={String(value ?? "")}
                required={f.required}
              />
            ) : (
              <input
                name={f.key}
                type={f.type}
                step={f.type === "number" ? "any" : undefined}
                required={f.required}
                defaultValue={String(value ?? "")}
              />
            )}
          </label>
        );
      })}
      <button
        className="button primary"
        type="submit"
        disabled={pending || state.ok}
      >
        {pending ? "Saving…" : state.ok ? "Saved" : "Save record"}
      </button>
      <p role="status">{state.message}</p>
    </form>
  );
}
export function SettingsForm({
  monthly = 99,
  annual = 999,
  budget = 1500,
  email = "",
  operator = "",
  address = "",
}: {
  monthly?: number;
  annual?: number;
  budget?: number;
  email?: string;
  operator?: string;
  address?: string;
}) {
  const [state, action, pending] = useActionState(saveSettings, {
    ok: false,
    message: "",
  });
  return (
    <form className="form" action={action}>
      <h2>Plans and operating details</h2>
      {[
        ["monthly", "Pro monthly price (₹)", monthly],
        ["annual", "Pro annual price (₹)", annual],
        ["budget", "Monthly operating budget (₹)", budget],
      ].map(([k, n, v]) => (
        <label key={k}>
          {n}
          <input
            type="number"
            name={String(k)}
            defaultValue={v}
            min="0"
            max="1000000"
            step="0.01"
          />
        </label>
      ))}
      <label>
        Public contact email
        <input name="email" type="email" defaultValue={email} />
      </label>
      <label>
        Operator name
        <input name="operator" defaultValue={operator} />
      </label>
      <label>
        Public address
        <textarea name="address" defaultValue={address} />
      </label>
      <button className="button primary" type="submit" disabled={pending}>
        Save settings
      </button>
      <p role="status">{state.message}</p>
    </form>
  );
}
export function CostForm() {
  const [state, action, pending] = useActionState(saveSettings, {
    ok: false,
    message: "",
  });
  return (
    <form className="form" action={action}>
      <input name="action" type="hidden" value="cost" />
      <h2>Record an expense</h2>
      <label>
        Month
        <input name="month" type="month" required />
      </label>
      <label>
        Category
        <select name="category">
          {["hosting", "data", "ai", "notifications", "other"].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label>
        Amount (₹)
        <input
          type="number"
          name="amount"
          min="0"
          max="100000000"
          step="0.01"
          required
        />
      </label>
      <label>
        Note
        <input name="note" maxLength={500} />
      </label>
      <button className="button primary" type="submit" disabled={pending}>
        Record expense
      </button>
      <p role="status">{state.message}</p>
    </form>
  );
}
export function SocialDraft({
  headline,
  summary,
  source,
}: {
  headline: string;
  summary: string;
  source: string;
}) {
  const [text, setText] = useState(""),
    [message, setMessage] = useState("");
  return (
    <section className="form" style={{ marginTop: 28 }}>
      <h2>Social media draft</h2>
      <button
        type="button"
        className="button"
        onClick={() =>
          setText(
            headline +
              "\n\n" +
              summary +
              "\n\nWhy it matters\n[Add verified editorial context]\n\nSource: " +
              source +
              "\n\nFiling Desk India · Financial Markets. Simplified.\nFor information and education.\n#FilingDeskIndia #FinancialNews",
          )
        }
      >
        Generate editable caption
      </button>
      <label>
        Instagram caption / YouTube script
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={12}
        />
      </label>
      <button
        className="button"
        disabled={!text}
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setMessage("Copied. Review before publishing.");
          } catch {
            setMessage("Copy unavailable. Select the text to copy.");
          }
        }}
      >
        Copy draft
      </button>
      <p role="status">{message}</p>
    </section>
  );
}
