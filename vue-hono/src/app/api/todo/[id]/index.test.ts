import { beforeEach, describe, expect, test } from "vitest";

import { prepareHarness } from "_/test/api";

const { clients, route } = await prepareHarness("todo/[id]");
const todo = clients["todo/[id]"];
const todos = clients["todos/{filter}"];

const clearAll = async () => {
  await todos.PATCH([], { json: { completed: true } });
  await todos.DELETE(["completed"]);
};

beforeEach(async () => {
  await clearAll();
});

describe(route, () => {
  test("fetches, updates and deletes a todo through middleware context", async () => {
    const { body: created } = await todos.POST([], {
      json: { title: "One" },
    });

    {
      const { body, response } = await todo.GET([created.id]);
      expect(response.status).toBe(200);
      expect(body).toEqual(created);
    }

    {
      const { body, response } = await todo.PATCH([created.id], {
        json: { title: "One edited" },
      });
      expect(response.status).toBe(200);
      expect(body.title).toBe("One edited");
    }

    {
      const { body, response } = await todo.PATCH([created.id], {
        json: { completed: true },
      });
      expect(response.status).toBe(200);
      expect(body.completed).toBe(true);
    }

    {
      const { response } = await todo.DELETE([created.id]);
      expect(response.status).toBe(204);
    }

    await expect(todo.GET([created.id])).rejects.toMatchObject({
      status: 404,
      response: expect.any(Response),
    });
  });

  test("returns 404 for missing todos and 400 for invalid ids", async () => {
    await expect(todo.GET([999_999])).rejects.toMatchObject({
      status: 404,
      response: expect.any(Response),
    });
    await expect(
      todo.PATCH([999_999], { json: { completed: true } }),
    ).rejects.toMatchObject({ status: 404 });
    await expect(todo.DELETE([999_999])).rejects.toMatchObject({
      status: 404,
    });
    await expect(todo.GET([0])).rejects.toMatchObject({ status: 400 });
    await expect(todo.GET(["abc" as never])).rejects.toMatchObject({
      status: 400,
    });
  });
});
