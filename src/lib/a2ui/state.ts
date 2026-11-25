import type { A2uiMessage } from "./messages";

/**
 * Surface bookkeeping shared by every Astra chat reducer (student, admin,
 * center), so the three copies cannot drift apart on these rules.
 */

/** A replayed frame must not create the same surface twice. */
export function appendNewA2ui(
  existing: A2uiMessage[],
  incoming: A2uiMessage[],
): A2uiMessage[] {
  const seen = new Set(existing.map((m) => JSON.stringify(m)));
  const fresh = incoming.filter((m) => !seen.has(JSON.stringify(m)));
  return fresh.length ? [...existing, ...fresh] : existing;
}

/**
 * Which surface a finished message keeps. The server's final list wins, even
 * when it is empty (the output guard may have removed the surface). Only a
 * message without the field keeps what was streamed.
 */
export function finalA2ui(
  server: A2uiMessage[] | undefined,
  streamed: A2uiMessage[] | undefined,
): A2uiMessage[] | undefined {
  return server ?? streamed;
}
