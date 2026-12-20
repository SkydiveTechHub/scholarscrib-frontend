"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { checkWorkerReady, readPushState, subscribeThisDevice } from "@/lib/push-client";

const PROMPT_AFTER_MS = 3 * 60_000;
// Once per tab session: dismissing it is respected until the tab is closed.
const SEEN_KEY = "sc:push-prompt-seen";

/**
 * Renders nothing. A few minutes after the student lands in the app, if this
 * device can show notifications but has not been asked yet, shows a toast with
 * a "Turn on" button.
 *
 * It is a toast rather than a bare Notification.requestPermission() call on
 * purpose: Safari and Firefox only honour the prompt from a click, and Chrome
 * suppresses prompts that were not user-initiated. The click is the gesture.
 */
export function PushPrompt() {
  useEffect(() => {
    let cancelled = false;
    let toastId: string | number | undefined;

    const timer = setTimeout(async () => {
      try {
        if (sessionStorage.getItem(SEEN_KEY)) return;
        // Only the "never asked" state. Denied, subscribed, unsupported and
        // iOS-needs-install are all left alone.
        if ((await readPushState()) !== "default") return;
        if ((await checkWorkerReady()) !== "ready") return;
        if (cancelled || document.visibilityState !== "visible") return;

        sessionStorage.setItem(SEEN_KEY, "1");
        toastId = toast("Get study reminders on this device?", {
          description: "A short nudge for today's plan and flashcards. You can turn it off any time in Settings.",
          duration: Infinity,
          action: {
            label: "Turn on",
            // First await inside is the permission prompt, so the click's
            // gesture is kept.
            onClick: () => {
              void subscribeThisDevice().then((result) => {
                if (result === "subscribed") toast.success("Notifications are on.");
                else if (result === "denied") {
                  toast.error("Notifications are blocked. Turn them on in your browser's site settings.");
                }
              });
            },
          },
          cancel: { label: "Not now", onClick: () => undefined },
        });
      } catch {
        // sessionStorage or the push APIs unavailable: no prompt.
      }
    }, PROMPT_AFTER_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (toastId !== undefined) toast.dismiss(toastId);
    };
  }, []);

  return null;
}
