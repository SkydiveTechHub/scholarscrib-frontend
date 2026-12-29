import { LuTriangleAlert } from "react-icons/lu";
import { figureNotice } from "@/lib/astra-chat/failures";

/** Under a reply whose figures no lookup could confirm. */
export function FigureNotice({ figures }: { figures?: readonly string[] }) {
  if (!figures?.length) return null;
  return (
    <p role="note" className="mt-1.5 flex items-start gap-1.5 px-1 text-xs text-muted">
      <LuTriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
      <span>{figureNotice(figures)}</span>
    </p>
  );
}
