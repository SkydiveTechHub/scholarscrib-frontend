/**
 * A2UI wire messages from Astra. Only the four v1.0 agent-to-renderer
 * messages are accepted, and anything malformed is dropped as a whole so a bad
 * surface can never half-render. The renderer validates components against the
 * catalog; this only guards the envelope and the size.
 */

export type A2uiMessage = { version: "1.0" } & Record<string, unknown>;

const KINDS = [
  "createSurface",
  "updateComponents",
  "updateDataModel",
  "deleteSurface",
] as const;

/** Server caps a message at 80 components; leave room for batched updates. */
export const MAX_A2UI_MESSAGES = 200;

function isMessage(raw: unknown): raw is A2uiMessage {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return false;
  const record = raw as Record<string, unknown>;
  if (record.version !== "1.0") return false;
  const kinds = KINDS.filter((kind) => {
    const body = record[kind];
    return !!body && typeof body === "object" && !Array.isArray(body);
  });
  if (kinds.length !== 1) return false;
  const body = record[kinds[0]] as Record<string, unknown>;
  return typeof body.surfaceId === "string" && body.surfaceId !== "";
}

/** Valid messages in order, or undefined when the field is absent/not a list. */
export function parseA2uiMessages(raw: unknown): A2uiMessage[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  if (raw.length > MAX_A2UI_MESSAGES) return [];
  const messages = raw.filter(isMessage);
  // One bad message poisons the surface: keep nothing rather than a fragment.
  return messages.length === raw.length ? messages : [];
}

/** True when any surface message defines a component of this type. */
export function hasComponent(messages: A2uiMessage[], name: string): boolean {
  return messages.some((message) => {
    const body = message.createSurface ?? message.updateComponents;
    const components = (body as { components?: unknown } | undefined)?.components;
    return (
      Array.isArray(components) &&
      components.some(
        (item) => (item as { component?: unknown } | null)?.component === name,
      )
    );
  });
}
