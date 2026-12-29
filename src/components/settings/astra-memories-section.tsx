"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  useDeleteTutorMemory,
  useTutorMemories,
  useUpdateTutorMemory,
} from "@/hooks/api/use-tutor-memories";
import {
  MEMORY_MAX_LENGTH,
  endsSoon,
  keptUntil,
  memoryKindLabel,
  type TutorMemory,
} from "@/lib/tutor/memories";
import { FormMessage, Section, inputClass } from "./section";

const messageOf = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong. Please try again.";

function MemoryRow({ memory }: { memory: TutorMemory }) {
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState("");
  const update = useUpdateTutorMemory();
  const remove = useDeleteTutorMemory();
  const busy = update.isPending || remove.isPending;
  const text = draft?.trim() ?? "";

  function stopEditing() {
    setDraft(null);
    setError("");
  }

  async function run(action: () => Promise<unknown>, done: string) {
    setError("");
    try {
      await action();
      setDraft(null);
      toast.success(done);
    } catch (err) {
      setError(messageOf(err));
    }
  }

  return (
    <li className="py-4 first:pt-0 last:pb-0">
      <FormMessage error={error} />
      {draft === null ? (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1 basis-60">
            <p className="break-words text-sm font-medium text-foreground">
              {memory.text}
            </p>
            <p className="mt-1 text-xs text-muted">
              {[memoryKindLabel(memory.kind), keptUntil(memory.expiresAt)]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {endsSoon(memory.expiresAt) && (
              <Button
                variant="secondary"
                size="sm"
                disabled={busy}
                aria-label={`Keep for longer: ${memory.text}`}
                onClick={() =>
                  run(
                    () => update.mutateAsync({ id: memory.id, renew: true }),
                    "Kept for longer.",
                  )
                }
              >
                Keep for longer
              </Button>
            )}
            <Button
              variant="secondary"
              size="sm"
              disabled={busy}
              aria-label={`Edit: ${memory.text}`}
              onClick={() => {
                setError("");
                setDraft(memory.text);
              }}
            >
              Edit
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={busy}
              aria-label={`Delete: ${memory.text}`}
              onClick={() =>
                run(() => remove.mutateAsync(memory.id), "Astra has forgotten that.")
              }
            >
              {remove.isPending ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (busy || text.length < 3) return;
            if (text === memory.text) return stopEditing();
            void run(() => update.mutateAsync({ id: memory.id, text }), "Saved.");
          }}
          className="flex flex-wrap items-center gap-2"
        >
          <input
            autoFocus
            aria-label="What Astra should remember"
            value={draft}
            maxLength={MEMORY_MAX_LENGTH}
            disabled={busy}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape" && !busy) stopEditing();
            }}
            className={`${inputClass} min-w-0 flex-1 basis-60`}
          />
          <Button type="submit" size="sm" disabled={busy || text.length < 3}>
            {update.isPending ? "Saving..." : "Save"}
          </Button>
          <Button variant="secondary" size="sm" disabled={busy} onClick={stopEditing}>
            Cancel
          </Button>
        </form>
      )}
    </li>
  );
}

/** Everything Astra remembers about the student, theirs to change or delete. */
export function AstraMemoriesSection() {
  const { data, isPending, isError, refetch, isFetching } = useTutorMemories();

  return (
    <Section
      title="What Astra remembers"
      description="Astra only remembers what you ask it to, or say yes to. It uses this in your chats."
    >
      {isPending ? (
        <p className="text-sm text-muted" role="status">
          Loading...
        </p>
      ) : isError && !data ? (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm text-muted" role="alert">
            This could not be loaded.
          </p>
          <Button
            variant="secondary"
            size="sm"
            disabled={isFetching}
            onClick={() => void refetch()}
          >
            Try again
          </Button>
        </div>
      ) : data.length === 0 ? (
        <p className="text-sm text-muted">
          Nothing yet. In a chat, try &ldquo;Remember that I like worked
          examples&rdquo;.
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {data.map((memory) => (
            <MemoryRow key={memory.id} memory={memory} />
          ))}
        </ul>
      )}
    </Section>
  );
}
