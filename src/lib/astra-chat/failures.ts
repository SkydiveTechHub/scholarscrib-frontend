/**
 * Shared by the three Astra chats: what a failed run tells the reader, and
 * which figures in a reply no lookup could confirm.
 */

export type RunFailure = { type: "error"; code: string; message: string };

const failure = (code: string, message: string): RunFailure => ({
  type: "error",
  code,
  message,
});

/** `done {ok: false, code}`. `UNAVAILABLE` offers a retry; `RUN_FINISHED` reloads the chat. */
export function runFailure(code: unknown): RunFailure {
  switch (code) {
    case "TIMEOUT":
      return failure(
        "UNAVAILABLE",
        "That took too long, so Astra stopped. Please try again, or ask for less at once.",
      );
    case "RECURSION_LIMIT":
      return failure(
        "UNAVAILABLE",
        "That needed too many steps. Please try again with one part at a time.",
      );
    // Someone else, or an earlier click, got there first. The chat has the result.
    case "RUN_ACTIVE":
    case "ACTION_SETTLED":
      return failure("RUN_FINISHED", "Astra has already dealt with this.");
    default:
      return failure("UNAVAILABLE", "Astra couldn't finish that reply. Please try again.");
  }
}

export type FigureCheck = { kind: "figureCheck"; figures: string[] };

/** The figures a saved reply could not match to a lookup. */
export function uncheckedFigures(groundedOn: unknown): string[] {
  if (!Array.isArray(groundedOn)) return [];
  return groundedOn.flatMap((item: unknown) => {
    if (!item || typeof item !== "object") return [];
    const { kind, figures } = item as { kind?: unknown; figures?: unknown };
    if (kind !== "figureCheck" || !Array.isArray(figures)) return [];
    return figures.filter((figure): figure is string => typeof figure === "string");
  });
}

export function figureNotice(figures: readonly string[]): string {
  return figures.length === 1
    ? `Astra couldn't match ${figures[0]} to its records. Check it before you rely on it.`
    : `Astra couldn't match these figures to its records: ${figures.join(", ")}. Check them before you rely on them.`;
}
