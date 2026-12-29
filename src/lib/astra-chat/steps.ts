/** Several changes waiting on one approval, and how each one ended. */

export const SEVERAL_CHANGES = "several_changes";

export type StepStatus = "done" | "failed" | "not_run";

export type ProposalStep = {
  summary: string;
  destructive: boolean;
  /** What this change will write, such as a message's text. */
  details?: { label: string; value: string }[];
  status?: StepStatus;
  outcome?: string;
};

const STATUSES: readonly StepStatus[] = ["done", "failed", "not_run"];

export function parseSteps(raw: unknown): ProposalStep[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item: unknown) => {
    if (!item || typeof item !== "object") return [];
    const row = item as Record<string, unknown>;
    if (typeof row.summary !== "string" || row.summary === "") return [];
    const details = (Array.isArray(row.details) ? row.details : []).flatMap((item: unknown) => {
      const { label, value } = (item ?? {}) as Record<string, unknown>;
      return typeof label === "string" && typeof value === "string" ? [{ label, value }] : [];
    });
    const status = STATUSES.find((known) => known === row.status);
    return [
      {
        summary: row.summary,
        destructive: row.destructive === true,
        ...(details.length > 0 ? { details } : {}),
        ...(status ? { status } : {}),
        ...(typeof row.outcome === "string" && row.outcome ? { outcome: row.outcome } : {}),
      },
    ];
  });
}

/** The part of a proposal that only several changes have. */
export function severalChanges(raw: Record<string, unknown>): {
  steps?: ProposalStep[];
  note?: string;
} {
  const steps = parseSteps(raw.steps);
  return {
    ...(steps.length > 0 ? { steps } : {}),
    ...(typeof raw.note === "string" && raw.note ? { note: raw.note } : {}),
  };
}

export function stepLabel(status: StepStatus | undefined): string {
  if (status === "done") return "Done";
  if (status === "failed") return "Failed";
  return status === "not_run" ? "Not run" : "";
}
