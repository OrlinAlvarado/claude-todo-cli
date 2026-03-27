# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install          # install dependencies
npm run build        # compile TypeScript to dist/
npm run dev -- <cmd> # run CLI without building (ts-node)
npm test             # run all tests
npm run test:watch   # run tests in watch mode
npm run test:coverage # run tests with coverage report
npm link             # install `todo` globally after building
```

Run a single test file:
```bash
npx jest tests/todoService.test.ts
```

Run tests matching a name pattern:
```bash
npx jest -t "addTodo"
```

## Architecture

The app is layered: **CLI → Service → Store**, with a separate validation module used by the service.

- **`src/validation/validators.ts`** — pure functions (`validateTitle`, `validateId`, `validateStatus`) that throw on invalid input. Called by the service before any mutation.
- **`src/store/todoStore.ts`** — `TodoStore` class wraps a JSON file (`~/.todo-cli/todos.json` by default). Accepts a custom `filePath` in its constructor — this is how tests get an isolated store (temp file per test).
- **`src/service/todoService.ts`** — `TodoService` class takes a `TodoStore` instance. Contains all business logic: creating UUIDs, filtering by status, enforcing state rules (e.g., can't complete an already-completed todo).
- **`src/cli/formatter.ts`** — ANSI color helpers for CLI output. No dependencies on other modules.
- **`src/index.ts`** — wires Commander.js commands to `TodoService` calls. Each command catches errors and exits with code 1.

`TodoStore.getById` supports prefix matching: if no exact UUID match is found, it falls back to `id.startsWith(prefix)`, so users can use the 8-char short IDs shown in `list` output.

Tests use temp files (created in `os.tmpdir()`) to isolate each test suite — no mocking of `fs`.
