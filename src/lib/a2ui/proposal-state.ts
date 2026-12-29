import { parseSteps, type ProposalStep } from "@/lib/astra-chat/steps";

/**
 * What an approval card should show, from the props the server last sent it.
 * The server updates the card in place after the decision, so this is the whole
 * story: waiting, done, dismissed or failed.
 */

export type ProposalKind = "pending" | "applied" | "dismissed" | "failed";

export type ProposalCardProps = {
  status?: unknown;
  outcome?: unknown;
  linkLabel?: unknown;
  linkPath?: unknown;
  steps?: unknown;
  note?: unknown;
};

export type ProposalView = {
  kind: ProposalKind;
  outcome: string;
  link: { label: string; href: string } | null;
  /** Several changes under one approval. Empty for a single change. */
  steps: ProposalStep[];
  note: string;
  /** Some changes went through before one failed. */
  partly: boolean;
};

const KINDS: readonly ProposalKind[] = ["pending", "applied", "dismissed", "failed"];

/** Only a path inside this app. Never another site, never a script. */
export function safeInternalPath(path: unknown): string | null {
  if (typeof path !== "string") return null;
  if (!path.startsWith("/") || path.startsWith("//")) return null;
  if (/[\s\\]/.test(path) || /^\/*[a-z][a-z0-9+.-]*:/i.test(path)) return null;
  return path;
}

export function proposalView(props: ProposalCardProps): ProposalView {
  const kind = KINDS.find((k) => k === props.status) ?? "pending";
  const href = safeInternalPath(props.linkPath);
  const label = typeof props.linkLabel === "string" ? props.linkLabel.trim() : "";
  const steps = parseSteps(props.steps);
  const partly = kind === "failed" && steps.some((step) => step.status === "done");
  return {
    kind,
    outcome: typeof props.outcome === "string" ? props.outcome : "",
    link: (kind === "applied" || partly) && href && label ? { label, href } : null,
    steps,
    note: typeof props.note === "string" ? props.note : "",
    partly,
  };
}
