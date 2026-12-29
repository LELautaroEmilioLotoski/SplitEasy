import { useCallback, useEffect, useState } from "react";
import { ApiError } from "../services/ApiError.ts";
import { getGroupDetail } from "../services/groupService";
import type { GroupDetail } from "../types/group";

export function useGroupDetail(token: string) {
  const [detail, setDetail] = useState<GroupDetail | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDetail = useCallback(
    async (signal?: AbortSignal): Promise<void> => {
      try {
        const data = await getGroupDetail(token, signal);
        setDetail(data);
        setError(null);
      } catch (reason) {
        if (signal?.aborted) {
          return;
        }
        setError(
          reason instanceof ApiError
            ? reason
            : new ApiError(0, "UNKNOWN_ERROR", "Ocurrió un error inesperado. Intentá de nuevo.")
        );
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [token]
  );

  useEffect(() => {
    const controller = new AbortController();
    void fetchDetail(controller.signal);
    return () => controller.abort();
  }, [fetchDetail]);

  const reload = useCallback(() => fetchDetail(), [fetchDetail]);

  return { detail, error, loading, reload };
}