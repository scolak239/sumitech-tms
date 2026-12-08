import type { Key, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { EmptyState, Skeleton } from "./feedback";

export type TableColumn<Row> = {
  id: string;
  header: string;
  cell: (row: Row) => ReactNode;
  numeric?: boolean;
};

type DataTableProps<Row> = {
  caption: string;
  columns: readonly TableColumn<Row>[];
  rows: readonly Row[];
  rowKey: (row: Row) => Key;
  loading?: boolean;
  loadingLabel?: string;
  emptyState?: { title: string; description: string };
};

function columnAlignment(numeric?: boolean) {
  return numeric ? "text-end tabular-nums" : "text-start";
}

export function DataTable<Row>({
  caption,
  columns,
  rows,
  rowKey,
  loading = false,
  loadingLabel = "Loading records",
  emptyState = { title: "No records", description: "Records will appear here when available." },
}: DataTableProps<Row>) {
  let content: ReactNode;

  if (loading) {
    content = [1, 2, 3].map((row) => (
      <tr key={row} aria-hidden="true">
        {columns.map(({ id, numeric }) => (
          <td key={id} className="h-row px-4 py-1">
            <Skeleton className={cn("w-20", numeric && "ms-auto")} />
          </td>
        ))}
      </tr>
    ));
  } else if (rows.length === 0) {
    content = (
      <tr>
        <td colSpan={columns.length}>
          <EmptyState {...emptyState} />
        </td>
      </tr>
    );
  } else {
    content = rows.map((row) => (
      <tr key={rowKey(row)} className="hover:bg-hover focus-within:bg-hover">
        {columns.map(({ id, cell, numeric }) => (
          <td key={id} className={cn("h-row whitespace-nowrap px-4", columnAlignment(numeric))}>
            {cell(row)}
          </td>
        ))}
      </tr>
    ));
  }

  return (
    <>
      {loading && <span role="status" className="sr-only">{loadingLabel}</span>}
      <div role="region" aria-label={caption} tabIndex={0} className="max-w-full overflow-x-auto focus-visible:-outline-offset-2">
        <table className="w-full border-separate border-spacing-0 text-body [&_tbody_tr:not(:last-child)>td]:border-b [&_tbody_td]:border-border" aria-busy={loading}>
          <caption className="sr-only">{caption}</caption>
          <thead className="bg-surface-secondary">
            <tr>
              {columns.map(({ id, header, numeric }) => (
                <th scope="col" key={id} className={cn("h-row whitespace-nowrap border-b border-border px-4 py-1 text-meta font-medium text-muted-foreground", columnAlignment(numeric))}>
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>{content}</tbody>
        </table>
      </div>
    </>
  );
}
