"use client";

import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { A2uiSurface, type ReactCatalogComponent } from "@a2ui/react";
import { renderMarkdown } from "@a2ui/markdown-it";
import {
  MessageProcessor,
  basicCatalog,
  injectBasicCatalogStyles,
  setMarkdownRenderer,
  type SurfaceModel,
} from "@a2ui/web_core/v1_0";
import type { A2uiMessage } from "@/lib/a2ui/messages";
import { A2uiChatProvider, type A2uiChatActions } from "./chat-context";
import { astraCatalog } from "./astra-catalog";

let ready = false;
function prepare() {
  if (ready) return;
  ready = true;
  injectBasicCatalogStyles();
  setMarkdownRenderer(renderMarkdown);
}

type Session = { processor: MessageProcessor<ReactCatalogComponent>; applied: number };

function newSession(): Session {
  prepare();
  return {
    processor: new MessageProcessor<ReactCatalogComponent>([basicCatalog, astraCatalog]),
    applied: 0,
  };
}

/** A broken surface must never take the reply down with it. */
class SurfaceBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Renders the A2UI surfaces of one Astra message. Messages arrive over time
 * while streaming, so each new batch is applied to a per-message processor.
 * A list that no longer extends what was applied (the server replaced it)
 * starts a fresh processor.
 */
function Surfaces({ messages }: { messages: A2uiMessage[] }) {
  const session = useRef<Session>(null);
  const [surfaces, setSurfaces] = useState<SurfaceModel<ReactCatalogComponent>[]>([]);

  useEffect(() => {
    if (!session.current || messages.length < session.current.applied) {
      session.current = newSession();
    }
    const current = session.current;
    const fresh = messages.slice(current.applied);
    if (fresh.length === 0 && surfaces.length > 0) return;
    try {
      current.processor.processMessages(fresh as never);
      current.applied = messages.length;
    } catch {
      // Invalid surface: show the text reply alone.
      session.current = newSession();
      session.current.applied = messages.length;
    }
    setSurfaces(Array.from(session.current.processor.getSurfaces().values()));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- surfaces is read only to skip no-op passes
  }, [messages]);

  return (
    <>
      {surfaces.map((surface) => (
        <A2uiSurface key={surface.id} surface={surface} />
      ))}
    </>
  );
}

export type A2uiViewProps = A2uiChatActions & { messages: A2uiMessage[] };

export default function A2uiView({ messages, ...chat }: A2uiViewProps) {
  const { onChoose, quiz, proposal, proposalBusy, onResolve, renderProposal } = chat;
  const actions = useMemo(
    () => ({ onChoose, quiz, proposal, proposalBusy, onResolve, renderProposal }),
    [onChoose, quiz, proposal, proposalBusy, onResolve, renderProposal],
  );
  return (
    <SurfaceBoundary>
      <A2uiChatProvider value={actions}>
        <div className="space-y-2">
          <Surfaces messages={messages} />
        </div>
      </A2uiChatProvider>
    </SurfaceBoundary>
  );
}
