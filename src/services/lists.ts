import api from "./api";
import type { ListView } from "../types";

export const fetchLists = async () => {
  return api.get<ListView[]>("/lists");
};

export const fetchListById = async (listId: string) => {
  return api.get<ListView>(`/lists/${listId}`);
};

export const createList = async (payload: Record<string, unknown>) => {
  return api.post<ListView>("/lists", payload);
};

export const updateList = async (listId: string, payload: Record<string, unknown>) => {
  return api.put<ListView>(`/lists/${listId}`, payload);
};

export const deleteList = async (listId: string) => {
  return api.delete<ListView>(`/lists/${listId}`);
};
