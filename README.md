# todo-cli

A simple, fast CLI todo list manager built with Node.js and TypeScript. Todos are stored locally in `~/.todo-cli/todos.json`.

## Prerequisites

- Node.js v16 or later
- npm v7 or later

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Build the project

```bash
npm run build
```

### 3. Link the CLI globally (optional)

```bash
npm link
```

After linking, you can run `todo` from anywhere in your terminal.

### Without linking — use via npx / ts-node

Run in development mode (no build required):

```bash
npm run dev -- <command> [args]
# e.g.
npm run dev -- add "Buy groceries"
```

Or after building, run directly with Node:

```bash
node dist/index.js <command> [args]
```

---

## Running Tests

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# With coverage report
npm run test:coverage
```

---

## Features & Commands

All commands support `--help` for inline usage information.

### `add <title>`

Add a new todo item.

```bash
todo add "Buy groceries"
todo add "Finish the project report"
```

- `title` is required and must be between 1 and 200 characters.
- Leading/trailing whitespace is trimmed automatically.

---

### `list`

List all todos.

```bash
todo list
```

**Options:**

| Flag | Description | Default |
|------|-------------|---------|
| `-s, --status <status>` | Filter by status: `all`, `pending`, `completed` | `all` |

**Examples:**

```bash
todo list                      # show all todos
todo list --status pending     # show only incomplete todos
todo list --status completed   # show only completed todos
todo list -s pending           # shorthand flag
```

Output includes a summary line with counts for total, pending, and completed todos.

---

### `show <id>`

Show full details of a single todo, including its timestamps.

```bash
todo show a1b2c3d4
```

- `id` can be the full UUID or the 8-character prefix shown in `list` output.

---

### `complete <id>`

Mark a todo as completed.

```bash
todo complete a1b2c3d4
```

- Throws an error if the todo is already completed.

---

### `uncomplete <id>`

Mark a completed todo as pending again.

```bash
todo uncomplete a1b2c3d4
```

- Throws an error if the todo is not currently completed.

---

### `update <id> <title>`

Update the title of an existing todo.

```bash
todo update a1b2c3d4 "Updated task title"
```

- The new title follows the same validation rules as `add`.

---

### `favorite <id>`

Mark a todo as a favorite. Favorites are displayed with a `★` icon in the list.

```bash
todo favorite a1b2c3d4
```

- Throws an error if the todo is already a favorite.

---

### `unfavorite <id>`

Remove a todo from favorites.

```bash
todo unfavorite a1b2c3d4
```

- Throws an error if the todo is not currently a favorite.

---

### `delete <id>`

Permanently delete a todo.

```bash
todo delete a1b2c3d4
```

- If the todo is marked as a favorite, a confirmation prompt is shown before deletion. Type `y` to confirm or anything else to cancel.

---

### `clear`

Remove all completed todos at once.

```bash
todo clear
```

---

## Input Validation

All inputs are validated before any operation is performed:

| Input | Rules |
|-------|-------|
| `title` | Non-empty string, max 200 characters, whitespace trimmed |
| `id` | Non-empty string, whitespace trimmed |
| `status` | Must be one of: `all`, `pending`, `completed` |

Errors are displayed in red with an `✗` prefix and exit with code `1`.

---

## Data Storage

Todos are persisted as JSON at:

- **Unix/macOS:** `~/.todo-cli/todos.json`
- **Windows:** `C:\Users\<username>\.todo-cli\todos.json`

The directory and file are created automatically on first use.

---

## Project Structure

```
todo-cli/
├── src/
│   ├── index.ts              # CLI entry point & command definitions
│   ├── types/
│   │   └── todo.ts           # Todo interface and TodoStatus type
│   ├── validation/
│   │   └── validators.ts     # Input validation functions
│   ├── store/
│   │   └── todoStore.ts      # File-system persistence layer
│   ├── service/
│   │   └── todoService.ts    # Business logic
│   └── cli/
│       └── formatter.ts      # ANSI-colored output helpers
├── tests/
│   ├── validators.test.ts
│   ├── todoStore.test.ts
│   └── todoService.test.ts
├── jest.config.js
├── tsconfig.json
└── package.json
```
