export type Task = {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  dueDate?: string;
  listId: string;
};

export type TaskList = {
  id: string;
  name: string;
  description?: string;
  createdAt?: string;
};

export type ListView = {
  id: string;
  title: string;
  description?: string;
  color?: string;
  totalTodos: number;
  completedTodos: number;
  completionPercentage: number;
  categories: string[];
};

export type TodoComment = {
  content: string;
  userName: string;
};

export type TodoView = {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  userName: string;
  userEmail: string;
  listId?: string;
  priority?: string;
  dueDate?: string;
  comments: TodoComment[];
};

export type UserProfile = {
  id: string;
  fullName: string;
  email: string;
  firebaseUuid: string;
  role: string;
};

export type ApiResponse<T> = {
  data: T;
};
