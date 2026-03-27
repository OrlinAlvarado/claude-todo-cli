#!/usr/bin/env node
import { Command } from 'commander';
import readline from 'readline';
import path from 'path';
import os from 'os';
import { TodoStore } from './store/todoStore';
import { TodoService } from './service/todoService';
import { formatTodoList, formatTodo, formatSuccess, formatError, formatInfo, formatWarning } from './cli/formatter';
import { validateStatus } from './validation/validators';

function confirm(prompt: string): Promise<boolean> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise(resolve => {
    rl.question(prompt, answer => {
      rl.close();
      resolve(answer.toLowerCase() === 'y');
    });
  });
}

const program = new Command();
const store = new TodoStore(path.join(os.homedir(), '.todo-cli', 'todos.json'));
const service = new TodoService(store);

program
  .name('todo')
  .description('A simple CLI todo list manager')
  .version('1.0.0');

program
  .command('add <title>')
  .description('Add a new todo item')
  .action((title: string) => {
    try {
      const todo = service.addTodo(title);
      console.log(formatSuccess(`Added: "${todo.title}" [${todo.id.slice(0, 8)}]`));
    } catch (err) {
      console.error(formatError((err as Error).message));
      process.exit(1);
    }
  });

program
  .command('list')
  .description('List all todos')
  .option('-s, --status <status>', 'Filter by status (all, pending, completed)', 'all')
  .action((opts: { status: string }) => {
    try {
      const status = validateStatus(opts.status);
      const todos = service.listTodos(status);
      console.log(formatTodoList(todos));
    } catch (err) {
      console.error(formatError((err as Error).message));
      process.exit(1);
    }
  });

program
  .command('show <id>')
  .description('Show details of a single todo')
  .action((id: string) => {
    try {
      const todo = service.getTodo(id);
      console.log(formatTodo(todo));
      console.log(`  Created: ${new Date(todo.createdAt).toLocaleString()}`);
      console.log(`  Updated: ${new Date(todo.updatedAt).toLocaleString()}`);
    } catch (err) {
      console.error(formatError((err as Error).message));
      process.exit(1);
    }
  });

program
  .command('complete <id>')
  .description('Mark a todo as completed')
  .action((id: string) => {
    try {
      const todo = service.completeTodo(id);
      console.log(formatSuccess(`Completed: "${todo.title}"`));
    } catch (err) {
      console.error(formatError((err as Error).message));
      process.exit(1);
    }
  });

program
  .command('uncomplete <id>')
  .description('Mark a completed todo as pending again')
  .action((id: string) => {
    try {
      const todo = service.uncompleteTodo(id);
      console.log(formatSuccess(`Marked as pending: "${todo.title}"`));
    } catch (err) {
      console.error(formatError((err as Error).message));
      process.exit(1);
    }
  });

program
  .command('update <id> <title>')
  .description('Update the title of a todo')
  .action((id: string, title: string) => {
    try {
      const todo = service.updateTodo(id, title);
      console.log(formatSuccess(`Updated: "${todo.title}" [${todo.id.slice(0, 8)}]`));
    } catch (err) {
      console.error(formatError((err as Error).message));
      process.exit(1);
    }
  });

program
  .command('favorite <id>')
  .description('Mark a todo as a favorite')
  .action((id: string) => {
    try {
      const todo = service.favoriteTodo(id);
      console.log(formatSuccess(`Marked as favorite: "${todo.title}"`));
    } catch (err) {
      console.error(formatError((err as Error).message));
      process.exit(1);
    }
  });

program
  .command('unfavorite <id>')
  .description('Remove a todo from favorites')
  .action((id: string) => {
    try {
      const todo = service.unfavoriteTodo(id);
      console.log(formatSuccess(`Removed from favorites: "${todo.title}"`));
    } catch (err) {
      console.error(formatError((err as Error).message));
      process.exit(1);
    }
  });

program
  .command('delete <id>')
  .description('Delete a todo permanently')
  .action(async (id: string) => {
    try {
      const todo = service.getTodo(id);
      if (todo.favorite) {
        console.log(formatWarning(`"${todo.title}" is marked as a favorite.`));
        const confirmed = await confirm('Are you sure you want to delete it? (y/N) ');
        if (!confirmed) {
          console.log(formatInfo('Deletion cancelled.'));
          return;
        }
      }
      service.deleteTodo(id);
      console.log(formatSuccess(`Deleted: "${todo.title}"`));
    } catch (err) {
      console.error(formatError((err as Error).message));
      process.exit(1);
    }
  });

program
  .command('clear')
  .description('Remove all completed todos')
  .action(() => {
    try {
      const count = service.clearCompleted();
      if (count === 0) {
        console.log(formatInfo('No completed todos to clear.'));
      } else {
        console.log(formatSuccess(`Cleared ${count} completed todo${count !== 1 ? 's' : ''}.`));
      }
    } catch (err) {
      console.error(formatError((err as Error).message));
      process.exit(1);
    }
  });

program.parse(process.argv);
