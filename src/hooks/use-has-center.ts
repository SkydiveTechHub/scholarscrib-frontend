"use client";

import { useMyCenters } from "@/hooks/api/use-student-centers";

/**
 * Whether the signed-in student belongs to at least one center.
 *
 * Only an ACTIVE membership counts: an unanswered invite, or a student who
 * left or was removed, has no tutor work to show. While the list is loading,
 * or if it fails to load, this is false, so center-only navigation stays
 * hidden rather than flashing in and disappearing.
 */
export function useHasCenter(): boolean {
  const { data } = useMyCenters();
  return data?.centers.some((c) => c.status === "ACTIVE") ?? false;
}
