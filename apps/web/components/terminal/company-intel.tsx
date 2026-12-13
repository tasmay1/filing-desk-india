"use client";

import { useState } from "react";
import { StickyNote, Save as SaveIcon, Trash2 } from "lucide-react";
import { TerminalPanel, PanelHead } from "./panel";
import { StatusBadge } from "./status-badge";
import { useLocalJson, writeLocalValue } from "./use-storage";

type NoteMap = Record<string, { text: string; updatedAt: string }>;

const NOTES_KEY = "desk-company-notes";

export function CompanyNotesWidget({
  companyName,
  demo,
}: {
  companyName: string;
  demo: boolean;
}) {
  const notes = useLocalJson<NoteMap>(
    NOTES_KEY,
    {},
    (v): v is NoteMap => Boolean(v && typeof v === "object" && !Array.isArray(v)),
  );
  const existing = notes[companyName];
  const [draft, setDraft] = useState(existing?.text ?? "");
  const [savedNotice, setSavedNotice] = useState("");

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const next: NoteMap = {
      ...notes,
      [companyName]: {
        text: draft,
        updatedAt: new Date().toISOString(),
      },
    };
    writeLocalValue(NOTES_KEY, JSON.stringify(next));
    setSavedNotice("Note saved locally.");
  }

  function handleClear() {
    const next = { ...notes };
    delete next[companyName];
    setDraft("");
    writeLocalValue(NOTES_KEY, JSON.stringify(next));
    setSavedNotice("Note cleared.");
  }

  return (
    <TerminalPanel ariaLabel="Personal research notes">
      <PanelHead
        title="My Research Notes"
        icon={<StickyNote size={15} />}
        badge={
          <StatusBadge
            tone={demo ? "demo" : "neutral"}
            label="Browser stored"
          />
        }
      />
      <div className="fd-panel-body">
        <form onSubmit={handleSave} className="form">
          <label>
            Notes for {companyName}
            <textarea
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                setSavedNotice("");
              }}
              placeholder="Record thesis points, balance sheet checks, or filing questions…"
              rows={4}
            />
          </label>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="submit" className="button primary">
              <SaveIcon size={14} /> Save note
            </button>
            {existing?.text && (
              <button type="button" className="button" onClick={handleClear}>
                <Trash2 size={14} /> Clear
              </button>
            )}
          </div>
          {savedNotice && (
            <p role="status" style={{ margin: 0 }}>
              {savedNotice}
            </p>
          )}
        </form>
      </div>
    </TerminalPanel>
  );
}
