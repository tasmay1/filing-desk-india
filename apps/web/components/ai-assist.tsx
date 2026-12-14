"use client";
import Link from "next/link";
import { useActionState } from "react";
import type { Field } from "@/lib/editor";
import { extractDocument, type AssistState } from "@/app/admin/assist/actions";
import { Editor } from "@/components/editor";

type Source = { id: string; name: string; authorization_status: string };
export function AiAssist({
  aiSources,
  sources,
  fields,
  disabled,
}: {
  aiSources: Source[];
  sources: Source[];
  fields: { filing: Field[]; ipo: Field[] };
  disabled: boolean;
}) {
  const [state, action, pending] = useActionState<AssistState, FormData>(
    extractDocument,
    { ok: false, message: "" },
  );
  return (
    <div className="two-columns">
      <section className="panel pad">
        <h2>Document text</h2>
        <form className="form" action={action}>
          <label>
            Document type
            <select name="kind" defaultValue="filing">
              <option value="filing">Corporate filing or announcement</option>
              <option value="ipo">IPO offer document (DRHP, RHP, prospectus)</option>
            </select>
          </label>
          <label>
            Source with approved AI use *
            <select name="source_id" required defaultValue="">
              <option value="">Choose a source</option>
              {aiSources.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} · {s.authorization_status}
                </option>
              ))}
            </select>
          </label>
          <label>
            Original document link (HTTPS) *
            <input name="source_url" type="url" required />
          </label>
          <label>
            Text from the document * (up to 30,000 characters; mark pages as [page 12])
            <textarea name="text" required rows={16} maxLength={30000} />
          </label>
          <button disabled={disabled || pending}>
            {pending ? "Extracting…" : "Extract draft fields"}
          </button>
          {state.message && (
            <p role="status" className={state.ok ? "notice" : "error"}>
              {state.message}
            </p>
          )}
        </form>
      </section>
      <section className="panel pad">
        <h2>Review in editor</h2>
        {state.ok && state.record && state.kind ? (
          <>
            {!!state.duplicates?.length && (
              <div className="notice">
                <p>Possible existing records. Check before saving:</p>
                <ul>
                  {state.duplicates.map((d) => (
                    <li key={d.id}>
                      <Link
                        href={
                          "/admin/content/" +
                          (state.kind === "ipo" ? "ipos" : "filings") +
                          "?id=" +
                          d.id
                        }
                      >
                        {d.title}
                      </Link>{" "}
                      ({Math.round(d.score * 100)}% similar)
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="notice">
              AI-extracted. Every value cites an excerpt under page
              references. Fill the announcement time yourself and leave
              verification blank until you have checked the original.
            </p>
            <Editor
              key={JSON.stringify(state.record)}
              type={state.kind === "ipo" ? "ipos" : "filings"}
              fields={fields[state.kind]}
              sources={sources}
              record={state.record}
            />
          </>
        ) : (
          <p>Extracted fields appear here for review.</p>
        )}
      </section>
    </div>
  );
}
