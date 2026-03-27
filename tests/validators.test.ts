import { validateTitle, validateId, validateStatus } from '../src/validation/validators';

describe('validateTitle', () => {
  it('returns trimmed title for valid input', () => {
    expect(validateTitle('  Buy groceries  ')).toBe('Buy groceries');
  });

  it('accepts a normal title', () => {
    expect(validateTitle('Buy groceries')).toBe('Buy groceries');
  });

  it('throws for empty string', () => {
    expect(() => validateTitle('')).toThrow('Title cannot be empty');
  });

  it('throws for whitespace-only string', () => {
    expect(() => validateTitle('   ')).toThrow('Title cannot be empty');
  });

  it('throws for non-string input', () => {
    expect(() => validateTitle(123)).toThrow('Title must be a string');
    expect(() => validateTitle(null)).toThrow('Title must be a string');
    expect(() => validateTitle(undefined)).toThrow('Title must be a string');
  });

  it('throws for title exceeding 200 characters', () => {
    expect(() => validateTitle('a'.repeat(201))).toThrow('Title cannot exceed 200 characters');
  });

  it('accepts title of exactly 200 characters', () => {
    const title = 'a'.repeat(200);
    expect(validateTitle(title)).toBe(title);
  });

  it('accepts title of 1 character', () => {
    expect(validateTitle('x')).toBe('x');
  });
});

describe('validateId', () => {
  it('returns trimmed ID for valid input', () => {
    expect(validateId('  abc123  ')).toBe('abc123');
  });

  it('accepts a normal ID', () => {
    expect(validateId('abc-123')).toBe('abc-123');
  });

  it('throws for empty string', () => {
    expect(() => validateId('')).toThrow('ID cannot be empty');
  });

  it('throws for whitespace-only string', () => {
    expect(() => validateId('   ')).toThrow('ID cannot be empty');
  });

  it('throws for non-string input', () => {
    expect(() => validateId(42)).toThrow('ID must be a string');
    expect(() => validateId(null)).toThrow('ID must be a string');
    expect(() => validateId(undefined)).toThrow('ID must be a string');
  });
});

describe('validateStatus', () => {
  it('accepts "all"', () => {
    expect(validateStatus('all')).toBe('all');
  });

  it('accepts "pending"', () => {
    expect(validateStatus('pending')).toBe('pending');
  });

  it('accepts "completed"', () => {
    expect(validateStatus('completed')).toBe('completed');
  });

  it('throws for unknown status', () => {
    expect(() => validateStatus('done')).toThrow('Status must be one of: all, pending, completed');
  });

  it('throws for empty string', () => {
    expect(() => validateStatus('')).toThrow('Status must be one of: all, pending, completed');
  });

  it('throws for non-string input', () => {
    expect(() => validateStatus(1)).toThrow('Status must be one of: all, pending, completed');
    expect(() => validateStatus(null)).toThrow('Status must be one of: all, pending, completed');
  });
});
