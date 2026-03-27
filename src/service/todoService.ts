import crypto from 'crypto';
import { Todo, TodoStatus } from '../types/todo';
import { TodoStore } from '../store/todoStore';
import { validateTitle, validateId, validateStatus } from '../validation/validators';

export class TodoService {
  constructor(private store: TodoStore) {}

  addTodo(title: string): Todo {
    const validTitle = validateTitle(title);
    const now = new Date().toISOString();
    const todo: Todo = {
      id: crypto.randomUUID(),
      title: validTitle,
      completed: false,
      favorite: false,
      createdAt: now,
      updatedAt: now,
    };
    return this.store.save(todo);
  }

  listTodos(status: TodoStatus = 'all'): Todo[] {
    validateStatus(status);
    const todos = this.store.getAll();
    if (status === 'pending') return todos.filter(t => !t.completed);
    if (status === 'completed') return todos.filter(t => t.completed);
    return todos;
  }

  getTodo(id: string): Todo {
    validateId(id);
    const todo = this.store.getById(id);
    if (!todo) throw new Error(`Todo with ID "${id}" not found`);
    return todo;
  }

  completeTodo(id: string): Todo {
    validateId(id);
    const todo = this.store.getById(id);
    if (!todo) throw new Error(`Todo with ID "${id}" not found`);
    if (todo.completed) throw new Error(`Todo "${todo.title}" is already completed`);
    const updated: Todo = { ...todo, completed: true, updatedAt: new Date().toISOString() };
    return this.store.save(updated);
  }

  uncompleteTodo(id: string): Todo {
    validateId(id);
    const todo = this.store.getById(id);
    if (!todo) throw new Error(`Todo with ID "${id}" not found`);
    if (!todo.completed) throw new Error(`Todo "${todo.title}" is not completed`);
    const updated: Todo = { ...todo, completed: false, updatedAt: new Date().toISOString() };
    return this.store.save(updated);
  }

  updateTodo(id: string, title: string): Todo {
    validateId(id);
    const validTitle = validateTitle(title);
    const todo = this.store.getById(id);
    if (!todo) throw new Error(`Todo with ID "${id}" not found`);
    const updated: Todo = { ...todo, title: validTitle, updatedAt: new Date().toISOString() };
    return this.store.save(updated);
  }

  favoriteTodo(id: string): Todo {
    validateId(id);
    const todo = this.store.getById(id);
    if (!todo) throw new Error(`Todo with ID "${id}" not found`);
    if (todo.favorite) throw new Error(`Todo "${todo.title}" is already a favorite`);
    const updated: Todo = { ...todo, favorite: true, updatedAt: new Date().toISOString() };
    return this.store.save(updated);
  }

  unfavoriteTodo(id: string): Todo {
    validateId(id);
    const todo = this.store.getById(id);
    if (!todo) throw new Error(`Todo with ID "${id}" not found`);
    if (!todo.favorite) throw new Error(`Todo "${todo.title}" is not a favorite`);
    const updated: Todo = { ...todo, favorite: false, updatedAt: new Date().toISOString() };
    return this.store.save(updated);
  }

  deleteTodo(id: string): void {
    validateId(id);
    const deleted = this.store.delete(id);
    if (!deleted) throw new Error(`Todo with ID "${id}" not found`);
  }

  clearCompleted(): number {
    const completed = this.store.getAll().filter(t => t.completed);
    if (completed.length === 0) return 0;
    return this.store.deleteMany(completed.map(t => t.id));
  }
}
