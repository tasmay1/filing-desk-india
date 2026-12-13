"use client";

import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";

export type Column<T> = {
  key: string;
  label: string;
  align?: "left" | "right";
  sortValue?: (row: T) => string | number;
  render: (row: T) => ReactNode;
};

export function FinancialTable<T>({
  rows,
  columns,
  rowKey,
  caption,
  initialSortKey,
  initialSortDir = "asc",
  stickyHeader = true,
}: {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string;
  caption: string;
  initialSortKey?: string;
  initialSortDir?: "asc" | "desc";
  stickyHeader?: boolean;
}) {
  const [sortKey, setSortKey] = useState(initialSortKey ?? "");
  const [sortDir, setSortDir] = useState<"asc" | "desc">(initialSortDir);

  const activeCol = columns.find((c) => c.key === sortKey);
  const sorted =
    activeCol?.sortValue && rows.length > 1
      ? [...rows].sort((a, b) => {
          const av = activeCol.sortValue!(a);
          const bv = activeCol.sortValue!(b);
          const cmp =
            typeof av === "number" && typeof bv === "number"
              ? av - bv
              : String(av).localeCompare(String(bv), "en-IN");
          return sortDir === "asc" ? cmp : -cmp;
        })
      : rows;

  function toggleSort(key: string) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  return (
    <div
      className="table-scroll fd-table-scroll"
      tabIndex={0}
      role="region"
      aria-label={caption}
    >
      <table className={`table fd-table ${stickyHeader ? "is-sticky" : ""}`}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((col) => {
              const sortable = Boolean(col.sortValue);
              const isSorted = sortKey === col.key;
              return (
                <th
                  key={col.key}
                  className={col.align === "right" ? "is-right" : undefined}
                  aria-sort={
                    sortable
                      ? isSorted
                        ? sortDir === "asc"
                          ? "ascending"
                          : "descending"
                        : "none"
                      : undefined
                  }
                >
                  {sortable ? (
                    <button
                      type="button"
                      className="fd-sort-btn"
                      onClick={() => toggleSort(col.key)}
                    >
                      <span>{col.label}</span>
                      {isSorted ? (
                        sortDir === "asc" ? (
                          <ArrowUp size={12} aria-hidden="true" />
                        ) : (
                          <ArrowDown size={12} aria-hidden="true" />
                        )
                      ) : (
                        <ArrowUpDown size={12} aria-hidden="true" />
                      )}
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={col.align === "right" ? "is-right" : undefined}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
