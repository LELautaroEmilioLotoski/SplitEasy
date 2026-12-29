import type { CreateGroupInput, CreateGroupResponse, GroupDetail } from "../types/group";
import { apiRequest } from "./ApiClient";


export function createGroup(input: CreateGroupInput): Promise<CreateGroupResponse> {
  return apiRequest<CreateGroupResponse>("/api/groups", { method: "POST", body: input });
}

export function getGroupDetail(token: string, signal?: AbortSignal): Promise<GroupDetail> {
  return apiRequest<GroupDetail>(`/api/groups/${encodeURIComponent(token)}`, { signal });
}