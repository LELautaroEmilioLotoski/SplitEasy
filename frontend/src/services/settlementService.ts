import type { SettlementsView } from "../types/settlement";
import { apiRequest } from "./ApiClient";


export function getSettlements(token: string, signal?: AbortSignal): Promise<SettlementsView> {
  return apiRequest<SettlementsView>(`/api/groups/${encodeURIComponent(token)}/settlements`, { signal });
}

export function updateSettlement(
  token: string,
  settlementId: string,
  isPaid: boolean
): Promise<SettlementsView> {
  return apiRequest<SettlementsView>(
    `/api/groups/${encodeURIComponent(token)}/settlements/${encodeURIComponent(settlementId)}`,
    { method: "PATCH", body: { isPaid } }
  );
}