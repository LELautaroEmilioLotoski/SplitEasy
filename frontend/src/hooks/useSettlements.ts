import { useCallback, useEffect, useState } from "react";
import { ApiError } from "../services/ApiError";
import { getSettlements, updateSettlement } from "../services/settlementService";
import type { SettlementsView } from "../types/settlement";

export function useSettlements(token: string) {
  const [view, setView] = useState<SettlementsView | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const fetchView = useCallback(
    async (signal?: AbortSignal): Promise<void> => {
      try {
        const data = await getSettlements(token, signal);
        setView(data);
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
    void fetchView(controller.signal);
    return () => controller.abort();
  }, [fetchView]);

  const reload = useCallback(() => fetchView(), [fetchView]);

  const toggle = async (settlementId: string, isPaid: boolean): Promise<void> => {
    setPendingId(settlementId);
    setActionError(null);
    setNotice(null);

    try {
      const next = await updateSettlement(token, settlementId, isPaid);
      setView(next);
    } catch (reason) {
      if (reason instanceof ApiError && reason.code === "SETTLEMENT_NOT_FOUND") {
        setNotice("Las transferencias cambiaron porque se modificaron los gastos del grupo. Actualizamos la lista.");
        await fetchView();
      } else {
        setActionError(
          reason instanceof ApiError ? reason.message : "Ocurrió un error inesperado. Intentá de nuevo."
        );
      }
    } finally {
      setPendingId(null);
    }
  };

  return { view, error, loading, reload, pendingId, actionError, notice, toggle };
}