"use client";

import { useState } from "react";
import { ProposalSteps } from "@/components/astra/proposal-steps";
import { buttonClass } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";
import {
  actionConfirmLabel,
  actionIsDanger,
  actionTitle,
  canEditProposal,
  fieldValues,
  proposalEdits,
} from "@/lib/tutor/actions";
import type { ActionProposal } from "@/lib/tutor/types";
import { TutorMarkdown } from "./tutor-markdown";

/**
 * The approve / not-now card for a pending change. In a chat bubble it opens a
 * dialog to review; `inline` (used inside an A2UI surface) shows the editable
 * fields on the card itself.
 */
export function ActionCard({
  proposal,
  busy,
  className,
  inline = false,
  onResolve,
}: {
  proposal: ActionProposal;
  busy: boolean;
  className?: string;
  inline?: boolean;
  onResolve: (approved: boolean, args?: Record<string, unknown>) => void;
}) {
  const title = actionTitle(proposal.tool);
  const danger = actionIsDanger(proposal);
  const editable = canEditProposal(proposal);
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState(() => fieldValues(proposal));
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Which button was pressed, so the card can say what it is doing meanwhile.
  const [deciding, setDeciding] = useState<"approve" | "dismiss" | null>(null);

  function approve() {
    if (!editable) {
      setDeciding("approve");
      onResolve(true);
      return;
    }
    const result = proposalEdits(proposal, values);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setDeciding("approve");
    onResolve(true, result.args);
  }

  function dismiss() {
    setDeciding("dismiss");
    onResolve(false);
  }

  const approveLabel =
    busy && deciding === "approve" ? "Applying…" : actionConfirmLabel(proposal);
  const dismissLabel = busy && deciding === "dismiss" ? "Dismissing…" : "Not now";

  const plan = proposal.steps ? (
    <ProposalSteps steps={proposal.steps} note={proposal.note} />
  ) : (
    <TutorMarkdown content={proposal.summary} />
  );

  const fieldsForm = editable && (
    <div className="mt-3 space-y-3">
      {proposal.fields?.map((field) => (
        <label key={field.key} className="block">
          <span className="text-xs font-semibold text-muted">{field.label}</span>
          <input
            value={values[field.key] ?? ""}
            disabled={busy}
            inputMode={field.type === "number" ? "decimal" : "text"}
            maxLength={field.maxLength}
            aria-invalid={errors[field.key] ? true : undefined}
            onChange={(event) => {
              const next = event.target.value;
              setValues((current) => ({ ...current, [field.key]: next }));
              setErrors((current) => {
                if (!current[field.key]) return current;
                const copy = { ...current };
                delete copy[field.key];
                return copy;
              });
            }}
            className="mt-1 min-h-11 w-full rounded-xl border border-border bg-background px-3 py-2 text-base text-foreground focus:border-primary focus:outline-none sm:text-sm"
          />
          {errors[field.key] && (
            <span className="mt-1 block text-xs text-danger">
              {errors[field.key]}
            </span>
          )}
        </label>
      ))}
    </div>
  );

  if (inline) {
    return (
      <div
        role="region"
        aria-label={title}
        aria-busy={busy}
        className={cn(
          "rounded-xl border border-border bg-card px-3.5 py-3",
          className,
        )}
      >
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
          {title}
        </p>
        <div className="mt-2 text-sm leading-relaxed text-foreground">
          {plan}
        </div>
        {fieldsForm}
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={dismiss}
            className={buttonClass("outline", "lg")}
          >
            {dismissLabel}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={approve}
            className={buttonClass(danger ? "danger" : "primary", "lg")}
          >
            {approveLabel}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label={title}
      aria-busy={busy}
      className={cn(
        "rounded-xl border border-border bg-card px-3.5 py-3",
        className,
      )}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">
        {title}
      </p>
      <div className="mt-2 text-sm leading-relaxed text-foreground">
        {plan}
      </div>
      <button
        type="button"
        disabled={busy}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="mt-2 text-xs font-semibold text-primary disabled:opacity-50"
      >
        {proposal.steps ? "Review changes" : "Review plan"}
      </button>
      <div className="mt-3">
        <button
          type="button"
          disabled={busy}
          onClick={dismiss}
          className={buttonClass("outline", "lg")}
        >
          {dismissLabel}
        </button>
      </div>
      <Modal
        open={open}
        title={title}
        busy={busy}
        onClose={() => setOpen(false)}
        className="max-w-2xl"
        overlayClassName="z-[80]"
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={dismiss}
              className={buttonClass("outline", "lg")}
            >
              {dismissLabel}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={approve}
              className={buttonClass(danger ? "danger" : "primary", "lg")}
            >
              {approveLabel}
            </button>
          </div>
        }
      >
        {plan}
        {fieldsForm}
      </Modal>
    </div>
  );
}
