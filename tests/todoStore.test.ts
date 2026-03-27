import fs from 'fs';
import path from 'path';
import os from 'os';
import { TodoStore } from '../src/store/todoStore';
import { Todo } from '../src/types/todo';

function makeTempPath(): string {
  return path.join(os.tmpdir(), `todo-store-test-${Date.now()}-${Math.random().toString(36).slice(2)}.json`);
}

function makeTodo(overrides: Partial<Todo> = {}): Todo {
  return {
    id: 'test-id-1',
    title: 'Test todo',
    completed: false,
    favorite: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}

describe('TodoStore', () => {
  let filePath: string;
  let store: TodoStore;

  beforeEach(() => {
    filePath = makeTempPath();
    store = new TodoStore(filePath);
  });

  afterEach(() => {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  });

  describe('getAll', () => {
    it('returns empty array when file does not exist yet', () => {
      expect(store.getAll()).toEqual([]);
    });

    it('returns all saved todos', () => {
      store.save(makeTodo({ id: '1', title: 'First' }));
      store.save(makeTodo({ id: '2', title: 'Second' }));
      expect(store.getAll()).toHaveLength(2);
    });

    it('returns empty array when file contains invalid JSON', () => {
      fs.writeFileSync(filePath, 'not-json', 'utf-8');
      expect(store.getAll()).toEqual([]);
    });

    it('returns empty array when file contains non-array JSON', () => {
      fs.writeFileSync(filePath, JSON.stringify({ key: 'value' }), 'utf-8');
      expect(store.getAll()).toEqual([]);
    });

    it('defaults favorite to false for legacy records missing the field', () => {
      const legacy = { id: '1', title: 'Old todo', completed: false, createdAt: '', updatedAt: '' };
      fs.writeFileSync(filePath, JSON.stringify([legacy]), 'utf-8');
      const todos = store.getAll();
      expect(todos[0].favorite).toBe(false);
    });
  });

  describe('getById', () => {
    it('returns todo by ID', () => {
      const todo = makeTodo();
      store.save(todo);
      expect(store.getById('test-id-1')).toEqual(todo);
    });

    it('returns undefined for unknown ID', () => {
      expect(store.getById('unknown')).toBeUndefined();
    });

    it('returns undefined when store is empty', () => {
      expect(store.getById('any-id')).toBeUndefined();
    });
  });

  describe('save', () => {
    it('adds a new todo', () => {
      const todo = makeTodo();
      const result = store.save(todo);
      expect(result).toEqual(todo);
      expect(store.getAll()).toHaveLength(1);
    });

    it('updates an existing todo without duplicating it', () => {
      const todo = makeTodo();
      store.save(todo);
      const updated = { ...todo, title: 'Updated title' };
      store.save(updated);
      expect(store.getAll()).toHaveLength(1);
      expect(store.getById(todo.id)?.title).toBe('Updated title');
    });

    it('persists todos to the file system', () => {
      store.save(makeTodo());
      const anotherStore = new TodoStore(filePath);
      expect(anotherStore.getAll()).toHaveLength(1);
    });
  });

  describe('delete', () => {
    it('deletes a todo and returns true', () => {
      const todo = makeTodo();
      store.save(todo);
      expect(store.delete(todo.id)).toBe(true);
      expect(store.getAll()).toHaveLength(0);
    });

    it('returns false for unknown ID', () => {
      expect(store.delete('unknown')).toBe(false);
    });

    it('only deletes the targeted todo', () => {
      store.save(makeTodo({ id: '1', title: 'Keep me' }));
      store.save(makeTodo({ id: '2', title: 'Delete me' }));
      store.delete('2');
      expect(store.getAll()).toHaveLength(1);
      expect(store.getById('1')).toBeDefined();
    });
  });

  describe('deleteMany', () => {
    it('deletes multiple todos and returns count', () => {
      store.save(makeTodo({ id: '1', title: 'One' }));
      store.save(makeTodo({ id: '2', title: 'Two' }));
      store.save(makeTodo({ id: '3', title: 'Three' }));
      const count = store.deleteMany(['1', '3']);
      expect(count).toBe(2);
      expect(store.getAll()).toHaveLength(1);
      expect(store.getById('2')).toBeDefined();
    });

    it('returns 0 if no IDs match', () => {
      store.save(makeTodo({ id: '1' }));
      expect(store.deleteMany(['999', '888'])).toBe(0);
      expect(store.getAll()).toHaveLength(1);
    });

    it('handles empty IDs array', () => {
      store.save(makeTodo({ id: '1' }));
      expect(store.deleteMany([])).toBe(0);
      expect(store.getAll()).toHaveLength(1);
    });
  });
});
