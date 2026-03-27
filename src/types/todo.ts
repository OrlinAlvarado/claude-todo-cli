export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export type TodoStatus = 'all' | 'pending' | 'completed';
