/** Where a reply came from: one entry per finished lookup, written by the server. */

export type AstraSource = {
  label: string;
  filters: { label: string; value: string }[];
  readAt: string | null;
  /** Rows Astra read, and how many matched when the list was cut short. */
  rows?: number;
  total?: number;
};

const count = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 0;

export function parseSource(raw: unknown): AstraSource | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const row = raw as Record<string, unknown>;
  if (typeof row.label !== "string" || row.label === "") return undefined;
  const filters = (Array.isArray(row.filters) ? row.filters : []).flatMap((item: unknown) => {
    if (!item || typeof item !== "object") return [];
    const { label, value } = item as Record<string, unknown>;
    return typeof label === "string" && typeof value === "string" ? [{ label, value }] : [];
  });
  const readAt =
    typeof row.readAt === "string" && !Number.isNaN(Date.parse(row.readAt)) ? row.readAt : null;
  return {
    label: row.label,
    filters,
    readAt,
    ...(count(row.rows) ? { rows: row.rows } : {}),
    ...(count(row.total) ? { total: row.total } : {}),
  };
}

export function sourcesOf(
  tools: readonly { source?: AstraSource }[] | undefined,
): AstraSource[] {
  return (tools ?? []).flatMap((tool) => (tool.source ? [tool.source] : []));
}

export function rowsText({ rows, total }: AstraSource): string {
  const n = (value: number) => value.toLocaleString("en-NG");
  if (rows === undefined) return "";
  if (total !== undefined && total > rows) return `${n(rows)} of ${n(total)} rows read`;
  if (rows === 0) return "Nothing found";
  return rows === 1 ? "1 row" : `${n(rows)} rows`;
}
