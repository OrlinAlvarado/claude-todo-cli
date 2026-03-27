import { TodoStatus } from '../types/todo';

const VALID_STATUSES: TodoStatus[] = ['all', 'pending', 'completed'];
const MAX_TITLE_LENGTH = 200;

export function validateTitle(title: unknown): string {
  if (typeof title !== 'string') {
    throw new Error('Title must be a string');
  }
  const trimmed = title.trim();
  if (trimmed.length === 0) {
    throw new Error('Title cannot be empty');
  }
  if (trimmed.length > MAX_TITLE_LENGTH) {
    throw new Error(`Title cannot exceed ${MAX_TITLE_LENGTH} characters`);
  }
  return trimmed;
}

export function validateId(id: unknown): string {
  if (typeof id !== 'string') {
    throw new Error('ID must be a string');
  }
  const trimmed = id.trim();
  if (trimmed.length === 0) {
    throw new Error('ID cannot be empty');
  }
  return trimmed;
}

export function validateStatus(status: unknown): TodoStatus {
  if (!VALID_STATUSES.includes(status as TodoStatus)) {
    throw new Error(`Status must be one of: ${VALID_STATUSES.join(', ')}`);
  }
  return status as TodoStatus;
}
