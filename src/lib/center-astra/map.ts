import { createAstraCodec } from "@/lib/astra-chat/codec";
import { parseProposal, parseSettled, pendingProposal } from "./proposals";

// Reading the wire format is shared with the other Astra chat. Only the way
// approval cards are parsed is this app's own.
export const codec = createAstraCodec({ parseProposal, parseSettled, pendingProposal });
export const { readActiveRun, mapMessage, mapThread, mapThreadList } = codec;
