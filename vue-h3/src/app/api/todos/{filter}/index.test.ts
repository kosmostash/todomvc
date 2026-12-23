import { existsSync } from "node:fs";
import { resolve } from "node:path";

import { beforeEach, describe, expect, test } from "vitest";

import { prepareHarness } from "_/test/api";
import { getDatabasePath } from "@/db";

const { clients, route } = await prepareHarness("todos/{filter}");
const todos = clients["todos/{filter}"];
const todo = clients["todo/[id]"];

const clearAll = async () => {
  await todos.PATCH([], { json: { completed: true } });
  await todos.DELETE(["completed"]);
};

beforeEach(async () => {
  await clearAll();
});

describe(route, () => {
  test("runs against the backend-scoped database file", () => {
    expect(process.env.DATABASE_URL).toBe("file:data/test-backend.db");

    const databasePath = getDatabasePath();
    expect(databasePath).toBe(resolve(process.cwd(), "data/test-backend.db"));
    expect(existsSync(databasePath)).toBe(true);
  });

  test("creates todos and rejects blank titles", async () => {
    const { body, response } = await todos.POST([], {
      json: { title: "Buy milk" },
    });

    expect(response.status).toBe(201);
    expect(body).toEqual({
      id: expect.any(Number),
      title: "Buy milk",
      completed: false,
    });

    await expect(
      todos.POST([], { json: { title: "   " } }),
    ).rejects.toMatchObject({
      status: 400,
      response: expect.any(Response),
    });
  });

  test("lists all todos with stats and filters by route param", async () => {
    const { body: first } = await todos.POST([], { json: { title: "One" } });
    const { body: second } = await todos.POST([], { json: { title: "Two" } });
    await todos.POST([], { json: { title: "Three" } });

    await todo.PATCH([second.id], { json: { completed: true } });

    const { body: all } = await todos.GET();

    expect(all.total).toBe(3);
    expect(all.active).toBe(2);
    expect(all.completed).toBe(1);
    expect(all.todos.map((entry) => entry.title)).toEqual([
      "One",
      "Two",
      "Three",
    ]);

    const { body: active } = await todos.GET(["active"]);

    expect(active.todos.map((entry) => entry.id)).toEqual([
      first.id,
      expect.any(Number),
    ]);
    expect(active.todos.every((entry) => !entry.completed)).toBe(true);
    expect(active.total).toBe(3);

    const { body: done } = await todos.GET(["completed"]);

    expect(done.todos).toHaveLength(1);
    expect(done.todos[0]?.id).toBe(second.id);

    await expect(todos.GET(["all" as never])).rejects.toMatchObject({
      status: 400,
    });
  });

  test("toggles all and clears completed todos", async () => {
    await todos.POST([], { json: { title: "One" } });
    await todos.POST([], { json: { title: "Two" } });

    const { body: toggled, response: toggleResponse } = await todos.PATCH([], {
      json: { completed: true },
    });

    expect(toggleResponse.status).toBe(200);
    expect(toggled.every((entry) => entry.completed)).toBe(true);

    const { response: clearResponse } = await todos.DELETE(["completed"]);

    expect(clearResponse.status).toBe(204);
    expect((await todos.GET()).body).toEqual({
      todos: [],
      total: 0,
      active: 0,
      completed: 0,
    });
  });
});
