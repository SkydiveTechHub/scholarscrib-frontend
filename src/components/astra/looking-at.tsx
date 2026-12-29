import { LuX } from "react-icons/lu";

/** The page Astra is told about with the next message. */
export function LookingAt({ label, onHide }: { label: string; onHide: () => void }) {
  return (
    <div className="flex items-center gap-1 px-3 pb-1.5 pt-1">
      <span
        title={label}
        className="min-w-0 truncate rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary-soft-foreground"
      >
        Looking at: {label}
      </span>
      <button
        type="button"
        onClick={onHide}
        aria-label="Don't share this page with Astra"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted hover:bg-secondary"
      >
        <LuX className="h-3.5 w-3.5" aria-hidden />
      </button>
    </div>
  );
}
