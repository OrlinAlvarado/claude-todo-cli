import { Todo } from '../types/todo';

// ANSI color codes
const R = '\x1b[0m';   // reset
const BOLD = '\x1b[1m';
const STRIKE = '\x1b[9m';
const GREEN = '\x1b[32m';
const YELLOW = '\x1b[33m';
const CYAN = '\x1b[36m';
const GRAY = '\x1b[90m';
const RED = '\x1b[31m';
const MAGENTA = '\x1b[35m';

export function formatTodo(todo: Todo, index?: number): string {
  const prefix = index !== undefined ? `${GRAY}${String(index + 1).padStart(3)}.${R} ` : '';
  const statusIcon = todo.completed ? `${GREEN}✓${R}` : `${YELLOW}○${R}`;
  const favoriteIcon = todo.favorite ? `${MAGENTA}★${R} ` : `${GRAY}☆${R} `;
  const idPart = `${GRAY}[${todo.id.slice(0, 8)}]${R}`;
  const titlePart = todo.completed
    ? `${STRIKE}${GRAY}${todo.title}${R}`
    : `${BOLD}${todo.title}${R}`;

  return `${prefix}${statusIcon} ${favoriteIcon}${idPart} ${titlePart}`;
}

export function formatTodoList(todos: Todo[]): string {
  if (todos.length === 0) {
    return `${GRAY}No todos found.${R}`;
  }
  const lines = todos.map((t, i) => formatTodo(t, i));
  const total = todos.length;
  const completed = todos.filter(t => t.completed).length;
  const pending = total - completed;
  const summary = `\n${GRAY}${total} total · ${YELLOW}${pending} pending${R}${GRAY} · ${GREEN}${completed} completed${R}`;
  return lines.join('\n') + summary;
}

export function formatSuccess(message: string): string {
  return `${GREEN}✓ ${message}${R}`;
}

export function formatError(message: string): string {
  return `${RED}✗ ${message}${R}`;
}

export function formatInfo(message: string): string {
  return `${CYAN}ℹ ${message}${R}`;
}

export function formatWarning(message: string): string {
  return `${YELLOW}⚠ ${message}${R}`;
}
