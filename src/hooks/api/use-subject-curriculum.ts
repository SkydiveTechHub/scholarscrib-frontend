"use client";

import { useQuery } from "@tanstack/react-query";
import { endpoints } from "@/lib/api/endpoints";
import { request } from "@/lib/api/http";
import { queryKeys } from "@/lib/api/query-keys";
import type { SubjectCurriculumOut } from "@/lib/api/types";

/**
 * A subject's curriculum: topics bucketed by class level and term.
 *
 * The backend serves this route without a session, so it is fetched
 * `anonymous`. That matters for the center console: a tutor holds a tutor
 * token, not a student one, and an authenticated call here would otherwise be
 * sent with the wrong realm's credentials.
 */
export function useSubjectCurriculum(subjectSlug: string | null | undefined) {
  return useQuery({
    queryKey: queryKeys.curriculum.subject(subjectSlug ?? ""),
    queryFn: () =>
      request<SubjectCurriculumOut>({
        method: "GET",
        url: endpoints.classroom.curriculum(subjectSlug!),
        anonymous: true,
      }),
    enabled: Boolean(subjectSlug),
    // The curriculum changes when an admin edits it, not while a tutor builds
    // an assignment.
    staleTime: 5 * 60_000,
  });
}
