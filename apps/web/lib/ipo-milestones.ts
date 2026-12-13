export type Milestone = {
  label: string;
  date: string;
  state: "past" | "today" | "future" | "unknown";
  confirmed: boolean;
  iso?: string | null;
};

export function milestone(
  label: string,
  display: string | null | undefined,
  iso: string | null | undefined,
  asOf: string,
  confirmed = Boolean(iso),
): Milestone {
  return {
    label,
    date: display || "Not confirmed",
    state: !iso || !confirmed ? "unknown" : iso < asOf ? "past" : iso === asOf ? "today" : "future",
    confirmed: Boolean(iso) && confirmed,
    iso,
  };
}
