/**
 * Server-side answer to "does this student belong to a center?", for pages
 * that only make sense with one (Assigned, Recommendations). The sidebar hides
 * those links with the same rule (`useHasCenter`), but a typed or bookmarked
 * URL still reaches the page, so the page checks too.
 */
import "server-only";

import { cache } from "react";
import { api } from "@/lib/api/server";
import { endpoints } from "@/lib/api/endpoints";
import { mapStudentCentersMine } from "@/lib/center-student-mappers";

/**
 * True when the student has an ACTIVE membership, false when they have none,
 * and `null` when it could not be determined (backend down, timeout). Callers
 * redirect only on `false`: a real center student must not be bounced off a
 * page because of a transient backend error.
 */
export const hasActiveCenter = cache(async (): Promise<boolean | null> => {
  try {
    const raw = await api<unknown>(endpoints.centers.mine);
    return mapStudentCentersMine(raw).centers.some(
      (c) => c.status === "ACTIVE",
    );
  } catch {
    // Unknown, including a rejected token (the page's own sign-in redirect
    // handles that case).
    return null;
  }
});
