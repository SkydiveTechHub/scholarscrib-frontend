import { LuCheck, LuCircleX, LuMinus } from "react-icons/lu";
import { TutorMarkdown } from "@/components/tutor/tutor-markdown";
import { stepLabel, type ProposalStep } from "@/lib/astra-chat/steps";
import { cn } from "@/lib/utils";

const TONES = { done: "text-success", failed: "text-danger", not_run: "text-muted" };
const ICONS = { done: LuCheck, failed: LuCircleX, not_run: LuMinus };

/** The changes one approval covers, in the order they run. */
export function ProposalSteps({ steps, note }: { steps: ProposalStep[]; note?: string }) {
  const waiting = steps.every((step) => !step.status);
  return (
    <div className="text-sm text-foreground">
      <ol className="space-y-2">
        {steps.map((step, index) => {
          const Icon = step.status ? ICONS[step.status] : null;
          return (
            <li key={index} className="flex gap-2.5 rounded-lg border border-border px-3 py-2">
              <span className="font-semibold tabular-nums text-muted">{index + 1}.</span>
              <div className="min-w-0 flex-1 break-words">
                <TutorMarkdown content={step.summary} />
                {step.details && (
                  <dl className="mt-1.5 max-h-60 space-y-1.5 overflow-y-auto text-xs">
                    {step.details.map((detail, at) => (
                      <div key={at}>
                        <dt className="font-semibold text-muted">{detail.label}</dt>
                        <dd className="whitespace-pre-wrap">{detail.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {waiting && step.destructive && (
                  <p className="mt-1 text-xs font-semibold text-danger">
                    This can&apos;t be undone
                  </p>
                )}
                {step.status && Icon && (
                  <p
                    className={cn(
                      "mt-1 flex items-start gap-1 text-xs font-semibold",
                      TONES[step.status],
                    )}
                  >
                    <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                    <span>
                      {stepLabel(step.status)}
                      {step.outcome ? `: ${step.outcome}` : ""}
                    </span>
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      {waiting && steps.length > 1 && (
        <p className="mt-2 text-xs text-muted">
          They run in this order. If one fails, the rest don&apos;t run.
        </p>
      )}
      {note && <p className="mt-2 text-xs text-muted">{note}</p>}
    </div>
  );
}
