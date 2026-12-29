"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { endpoints } from "@/lib/api/endpoints";
import { request } from "@/lib/api/http";
import { queryKeys } from "@/lib/api/query-keys";
import type { OkOut } from "@/lib/api/types";
import type { TutorMemory } from "@/lib/tutor/memories";

export function useTutorMemories() {
  return useQuery({
    queryKey: queryKeys.tutor.memories(),
    queryFn: async () => {
      const res = await request<{ memories: TutorMemory[] }>({
        method: "GET",
        url: endpoints.tutor.memories,
      });
      return res.memories;
    },
  });
}

/** Change a memory's words, or `renew` it for another 180 days. */
export function useUpdateTutorMemory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...change }: { id: string; text?: string; renew?: boolean }) =>
      request<TutorMemory>({
        method: "PATCH",
        url: endpoints.tutor.memory(id),
        data: change,
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.tutor.memories() }),
  });
}

export function useDeleteTutorMemory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      request<OkOut>({ method: "DELETE", url: endpoints.tutor.memory(id) }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.tutor.memories() }),
  });
}
