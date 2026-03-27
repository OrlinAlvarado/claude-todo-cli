import fs from 'fs';
import path from 'path';
import os from 'os';
import { TodoService } from '../src/service/todoService';
import { TodoStore } from '../src/store/todoStore';

function makeTempService(): { service: TodoService; filePath: string } {
  const filePath = path.join(
    os.tmpdir(),
    `todo-svc-test-${Date.now()}-${Math.random().toString(36).slice(2)}.json`
  );
  const store = new TodoStore(filePath);
  return { service: new TodoService(store), filePath };
}

describe('TodoService', () => {
  let service: TodoService;
  let filePath: string;

  beforeEach(() => {
    ({ service, filePath } = makeTempService());
  });

  afterEach(() => {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  });

  // ─── addTodo ────────────────────────────────────────────────────────────────

  describe('addTodo', () => {
    it('adds a todo with the given title', () => {
      const todo = service.addTodo('Buy groceries');
      expect(todo.title).toBe('Buy groceries');
      expect(todo.completed).toBe(false);
      expect(todo.favorite).toBe(false);
      expect(todo.id).toBeDefined();
      expect(todo.createdAt).toBeDefined();
      expect(todo.updatedAt).toBeDefined();
    });

    it('trims whitespace from title', () => {
      const todo = service.addTodo('  Buy groceries  ');
      expect(todo.title).toBe('Buy groceries');
    });

    it('generates a unique ID for each todo', () => {
      const a = service.addTodo('First');
      const b = service.addTodo('Second');
      expect(a.id).not.toBe(b.id);
    });

    it('throws for empty title', () => {
      expect(() => service.addTodo('')).toThrow('Title cannot be empty');
    });

    it('throws for whitespace-only title', () => {
      expect(() => service.addTodo('   ')).toThrow('Title cannot be empty');
    });

    it('throws for title exceeding 200 characters', () => {
      expect(() => service.addTodo('x'.repeat(201))).toThrow('Title cannot exceed 200 characters');
    });

    it('throws for non-string title', () => {
      expect(() => service.addTodo(null as unknown as string)).toThrow('Title must be a string');
    });
  });

  // ─── listTodos ──────────────────────────────────────────────────────────────

  describe('listTodos', () => {
    beforeEach(() => {
      service.addTodo('Todo 1');
      const todo2 = service.addTodo('Todo 2');
      service.completeTodo(todo2.id);
      service.addTodo('Todo 3');
    });

    it('returns all todos with no argument', () => {
      expect(service.listTodos()).toHaveLength(3);
    });

    it('returns all todos with status "all"', () => {
      expect(service.listTodos('all')).toHaveLength(3);
    });

    it('returns only pending todos', () => {
      const pending = service.listTodos('pending');
      expect(pending).toHaveLength(2);
      expect(pending.every(t => !t.completed)).toBe(true);
    });

    it('returns only completed todos', () => {
      const completed = service.listTodos('completed');
      expect(completed).toHaveLength(1);
      expect(completed.every(t => t.completed)).toBe(true);
    });

    it('returns empty array when no todos match the filter', () => {
      const { service: emptyService, filePath: fp } = makeTempService();
      emptyService.addTodo('Pending only');
      const result = emptyService.listTodos('completed');
      expect(result).toEqual([]);
      if (fs.existsSync(fp)) fs.unlinkSync(fp);
    });

    it('throws for invalid status', () => {
      expect(() => service.listTodos('done' as never)).toThrow('Status must be one of');
    });
  });

  // ─── getTodo ────────────────────────────────────────────────────────────────

  describe('getTodo', () => {
    it('returns the todo for a valid ID', () => {
      const todo = service.addTodo('Test');
      expect(service.getTodo(todo.id)).toEqual(todo);
    });

    it('throws for unknown ID', () => {
      expect(() => service.getTodo('unknown-id')).toThrow('not found');
    });

    it('throws for empty ID', () => {
      expect(() => service.getTodo('')).toThrow('ID cannot be empty');
    });
  });

  // ─── completeTodo ───────────────────────────────────────────────────────────

  describe('completeTodo', () => {
    it('marks a todo as completed', () => {
      const todo = service.addTodo('Test');
      const result = service.completeTodo(todo.id);
      expect(result.completed).toBe(true);
    });

    it('updates the updatedAt timestamp', () => {
      const todo = service.addTodo('Test');
      const before = todo.updatedAt;
      // Small delay to ensure timestamp differs
      jest.useFakeTimers();
      jest.advanceTimersByTime(1000);
      const result = service.completeTodo(todo.id);
      jest.useRealTimers();
      expect(result.updatedAt).not.toBe(before);
    });

    it('throws for unknown ID', () => {
      expect(() => service.completeTodo('no-such-id')).toThrow('not found');
    });

    it('throws if todo is already completed', () => {
      const todo = service.addTodo('Test');
      service.completeTodo(todo.id);
      expect(() => service.completeTodo(todo.id)).toThrow('already completed');
    });

    it('throws for empty ID', () => {
      expect(() => service.completeTodo('')).toThrow('ID cannot be empty');
    });
  });

  // ─── uncompleteTodo ─────────────────────────────────────────────────────────

  describe('uncompleteTodo', () => {
    it('marks a completed todo as pending', () => {
      const todo = service.addTodo('Test');
      service.completeTodo(todo.id);
      const result = service.uncompleteTodo(todo.id);
      expect(result.completed).toBe(false);
    });

    it('throws for unknown ID', () => {
      expect(() => service.uncompleteTodo('no-such-id')).toThrow('not found');
    });

    it('throws if todo is not completed', () => {
      const todo = service.addTodo('Test');
      expect(() => service.uncompleteTodo(todo.id)).toThrow('not completed');
    });

    it('throws for empty ID', () => {
      expect(() => service.uncompleteTodo('')).toThrow('ID cannot be empty');
    });
  });

  // ─── updateTodo ─────────────────────────────────────────────────────────────

  describe('updateTodo', () => {
    it('updates the title of a todo', () => {
      const todo = service.addTodo('Original');
      const result = service.updateTodo(todo.id, 'New title');
      expect(result.title).toBe('New title');
    });

    it('trims whitespace from the new title', () => {
      const todo = service.addTodo('Original');
      const result = service.updateTodo(todo.id, '  Trimmed  ');
      expect(result.title).toBe('Trimmed');
    });

    it('preserves the completed state', () => {
      const todo = service.addTodo('Test');
      service.completeTodo(todo.id);
      const result = service.updateTodo(todo.id, 'Updated');
      expect(result.completed).toBe(true);
    });

    it('throws for unknown ID', () => {
      expect(() => service.updateTodo('unknown', 'New')).toThrow('not found');
    });

    it('throws for empty new title', () => {
      const todo = service.addTodo('Original');
      expect(() => service.updateTodo(todo.id, '')).toThrow('Title cannot be empty');
    });

    it('throws for title exceeding 200 characters', () => {
      const todo = service.addTodo('Original');
      expect(() => service.updateTodo(todo.id, 'x'.repeat(201))).toThrow(
        'Title cannot exceed 200 characters'
      );
    });

    it('throws for empty ID', () => {
      expect(() => service.updateTodo('', 'New')).toThrow('ID cannot be empty');
    });
  });

  // ─── favoriteTodo ───────────────────────────────────────────────────────────

  describe('favoriteTodo', () => {
    it('marks a todo as favorite', () => {
      const todo = service.addTodo('Test');
      const result = service.favoriteTodo(todo.id);
      expect(result.favorite).toBe(true);
    });

    it('persists the favorite flag', () => {
      const todo = service.addTodo('Test');
      service.favoriteTodo(todo.id);
      expect(service.getTodo(todo.id).favorite).toBe(true);
    });

    it('throws for unknown ID', () => {
      expect(() => service.favoriteTodo('no-such-id')).toThrow('not found');
    });

    it('throws if already a favorite', () => {
      const todo = service.addTodo('Test');
      service.favoriteTodo(todo.id);
      expect(() => service.favoriteTodo(todo.id)).toThrow('already a favorite');
    });

    it('throws for empty ID', () => {
      expect(() => service.favoriteTodo('')).toThrow('ID cannot be empty');
    });
  });

  // ─── unfavoriteTodo ─────────────────────────────────────────────────────────

  describe('unfavoriteTodo', () => {
    it('removes a todo from favorites', () => {
      const todo = service.addTodo('Test');
      service.favoriteTodo(todo.id);
      const result = service.unfavoriteTodo(todo.id);
      expect(result.favorite).toBe(false);
    });

    it('persists the unfavorite change', () => {
      const todo = service.addTodo('Test');
      service.favoriteTodo(todo.id);
      service.unfavoriteTodo(todo.id);
      expect(service.getTodo(todo.id).favorite).toBe(false);
    });

    it('throws for unknown ID', () => {
      expect(() => service.unfavoriteTodo('no-such-id')).toThrow('not found');
    });

    it('throws if not a favorite', () => {
      const todo = service.addTodo('Test');
      expect(() => service.unfavoriteTodo(todo.id)).toThrow('not a favorite');
    });

    it('throws for empty ID', () => {
      expect(() => service.unfavoriteTodo('')).toThrow('ID cannot be empty');
    });
  });

  // ─── deleteTodo ─────────────────────────────────────────────────────────────

  describe('deleteTodo', () => {
    it('deletes an existing todo', () => {
      const todo = service.addTodo('Delete me');
      service.deleteTodo(todo.id);
      expect(service.listTodos()).toHaveLength(0);
    });

    it('does not affect other todos', () => {
      service.addTodo('Keep me');
      const todo2 = service.addTodo('Delete me');
      service.deleteTodo(todo2.id);
      expect(service.listTodos()).toHaveLength(1);
      expect(service.listTodos()[0].title).toBe('Keep me');
    });

    it('deletes a favorite todo without error (confirmation is a CLI concern)', () => {
      const todo = service.addTodo('Favorite task');
      service.favoriteTodo(todo.id);
      service.deleteTodo(todo.id);
      expect(service.listTodos()).toHaveLength(0);
    });

    it('throws for unknown ID', () => {
      expect(() => service.deleteTodo('no-such-id')).toThrow('not found');
    });

    it('throws for empty ID', () => {
      expect(() => service.deleteTodo('')).toThrow('ID cannot be empty');
    });
  });

  // ─── clearCompleted ─────────────────────────────────────────────────────────

  describe('clearCompleted', () => {
    it('removes all completed todos and returns count', () => {
      service.addTodo('Keep 1');
      const todo2 = service.addTodo('Remove 1');
      const todo3 = service.addTodo('Remove 2');
      service.completeTodo(todo2.id);
      service.completeTodo(todo3.id);

      const count = service.clearCompleted();
      expect(count).toBe(2);
      expect(service.listTodos()).toHaveLength(1);
      expect(service.listTodos()[0].title).toBe('Keep 1');
    });

    it('returns 0 when no completed todos exist', () => {
      service.addTodo('Pending');
      expect(service.clearCompleted()).toBe(0);
      expect(service.listTodos()).toHaveLength(1);
    });

    it('returns 0 when store is empty', () => {
      expect(service.clearCompleted()).toBe(0);
    });

    it('removes all todos when all are completed', () => {
      const a = service.addTodo('A');
      const b = service.addTodo('B');
      service.completeTodo(a.id);
      service.completeTodo(b.id);
      expect(service.clearCompleted()).toBe(2);
      expect(service.listTodos()).toHaveLength(0);
    });
  });
});
