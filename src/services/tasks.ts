import api from "./api";
import type { TodoView } from "../types";

export const fetchTaskGraph = async () => {
  return api.get<TodoView[]>("/todo/graph");
};

export const fetchTaskById = async (taskId: string) => {
  return api.get<TodoView>(`/todo/${taskId}`);
};

export const createTask = async (payload: Record<string, unknown>) => {
  return api.post("/todo", payload);
};

export const updateTask = async (taskId: string, payload: Record<string, unknown>) => {
  return api.put(`/todo/${taskId}`, payload);
};

export const deleteTask = async (taskId: string) => {
  return api.delete(`/todo/${taskId}`);
};
