import { mkdirSync } from "node:fs";
import { dirname, isAbsolute, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

import type { Todo, TodoFilter, TodoList } from "@/types/todo";

type TodoRow = {
  id: number;
  title: string;
  completed: number;
};

const DEFAULT_DATABASE_URL = "file:data/todomvc.db";

let database: DatabaseSync | undefined;
let openedPath: string | undefined;

const resolveDatabasePath = (location: string): string => {
  if (location === ":memory:") {
    return location;
  }

  const raw = location.startsWith("file:") ? location.slice("file:".length) : location;
  const fullPath = isAbsolute(raw) ? raw : resolve(process.cwd(), raw);
  mkdirSync(dirname(fullPath), { recursive: true });
  return fullPath;
};

const getDatabase = (): DatabaseSync => {
  const location = process.env.DATABASE_URL ?? DEFAULT_DATABASE_URL;
  const databasePath = resolveDatabasePath(location);

  if (database && openedPath === databasePath) {
    return database;
  }

  database?.close();
  database = new DatabaseSync(databasePath);
  openedPath = databasePath;

  database.exec("PRAGMA busy_timeout = 5000;");
  database.exec(`
    CREATE TABLE IF NOT EXISTS todos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0
    );
  `);

  return database;
};

const toTodo = (row: TodoRow): Todo => ({
  id: Number(row.id),
  title: String(row.title),
  completed: Boolean(row.completed),
});

export const getDatabasePath = (): string => {
  getDatabase();
  return openedPath as string;
};

export const listTodos = (filter?: TodoFilter): TodoList => {
  const rows = getDatabase()
    .prepare("SELECT id, title, completed FROM todos ORDER BY id ASC")
    .all() as unknown as TodoRow[];

  const all = rows.map(toTodo);
  const completed = all.filter((todo) => todo.completed).length;
  const active = all.length - completed;

  const todos =
    filter === "active"
      ? all.filter((todo) => !todo.completed)
      : filter === "completed"
        ? all.filter((todo) => todo.completed)
        : all;

  return {
    todos,
    total: all.length,
    active,
    completed,
  };
};

export const getTodo = (id: number): Todo | undefined => {
  const row = getDatabase()
    .prepare("SELECT id, title, completed FROM todos WHERE id = ?")
    .get(id) as unknown as TodoRow | undefined;

  return row ? toTodo(row) : undefined;
};

export const createTodo = (title: string): Todo => {
  const result = getDatabase()
    .prepare("INSERT INTO todos (title, completed) VALUES (?, 0)")
    .run(title);

  return getTodo(Number(result.lastInsertRowid)) as Todo;
};

export const updateTodo = (
  id: number,
  updates: { title?: string; completed?: boolean },
): Todo | undefined => {
  const assignments: string[] = [];
  const values: Array<string | number> = [];

  if (updates.title !== undefined) {
    assignments.push("title = ?");
    values.push(updates.title);
  }
  if (updates.completed !== undefined) {
    assignments.push("completed = ?");
    values.push(updates.completed ? 1 : 0);
  }

  if (assignments.length === 0) {
    return getTodo(id);
  }

  values.push(id);
  const result = getDatabase()
    .prepare(`UPDATE todos SET ${assignments.join(", ")} WHERE id = ?`)
    .run(...values);

  return Number(result.changes) > 0 ? getTodo(id) : undefined;
};

export const deleteTodo = (id: number): boolean => {
  const result = getDatabase().prepare("DELETE FROM todos WHERE id = ?").run(id);
  return Number(result.changes) > 0;
};

export const setAllCompleted = (completed: boolean): Todo[] => {
  const db = getDatabase();
  db.prepare("UPDATE todos SET completed = ?").run(completed ? 1 : 0);

  const rows = db
    .prepare("SELECT id, title, completed FROM todos ORDER BY id ASC")
    .all() as unknown as TodoRow[];

  return rows.map(toTodo);
};

export const clearCompleted = (): number => {
  const result = getDatabase()
    .prepare("DELETE FROM todos WHERE completed = 1")
    .run();

  return Number(result.changes);
};
