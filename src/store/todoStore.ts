import fs from 'fs';
import path from 'path';
import os from 'os';
import { Todo } from '../types/todo';

export class TodoStore {
  private filePath: string;

  constructor(filePath?: string) {
    this.filePath = filePath ?? path.join(os.homedir(), '.todo-cli', 'todos.json');
  }

  private ensureFile(): void {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([]), 'utf-8');
    }
  }

  private read(): Todo[] {
    this.ensureFile();
    try {
      const raw = fs.readFileSync(this.filePath, 'utf-8');
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      // Normalize legacy records that predate the favorite field
      return (parsed as Partial<Todo>[]).map(t => ({ favorite: false, ...t })) as Todo[];
    } catch {
      return [];
    }
  }

  private write(todos: Todo[]): void {
    this.ensureFile();
    fs.writeFileSync(this.filePath, JSON.stringify(todos, null, 2), 'utf-8');
  }

  getAll(): Todo[] {
    return this.read();
  }

  getById(id: string): Todo | undefined {
    const todos = this.read();
    // Exact match first, then prefix match for convenience with short IDs
    return todos.find(t => t.id === id) ?? todos.find(t => t.id.startsWith(id));
  }

  save(todo: Todo): Todo {
    const todos = this.read();
    const index = todos.findIndex(t => t.id === todo.id);
    if (index >= 0) {
      todos[index] = todo;
    } else {
      todos.push(todo);
    }
    this.write(todos);
    return todo;
  }

  delete(id: string): boolean {
    const todos = this.read();
    const filtered = todos.filter(t => t.id !== id);
    if (filtered.length === todos.length) return false;
    this.write(filtered);
    return true;
  }

  deleteMany(ids: string[]): number {
    const todos = this.read();
    const filtered = todos.filter(t => !ids.includes(t.id));
    const count = todos.length - filtered.length;
    this.write(filtered);
    return count;
  }
}
