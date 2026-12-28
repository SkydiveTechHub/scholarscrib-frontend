import {
  reduceAstra,
  type AstraAction,
  type AstraState,
} from "@/lib/astra-chat/chat-state";
import { statusLabel } from "./labels";

// The reducer, state shape and helpers are shared with the other Astra chat.
export {
  DRAFT_ID,
  initialAstraState,
  storedReplyIsNew,
  turnLanded,
} from "@/lib/astra-chat/chat-state";
export type { AstraAction, AstraPhase, AstraState } from "@/lib/astra-chat/chat-state";

/** This app's reducer: shared logic, this app's stage-line wording. */
export function astraReducer(incoming: AstraState, action: AstraAction): AstraState {
  return reduceAstra(incoming, action, statusLabel);
}
