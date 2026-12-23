import { defineRoute, HTTPError } from "_/api";
import { deleteTodo, updateTodo } from "@/db";
import type { Todo, TodoTitle } from "@/types/todo";

type TodoId = VRefine<number, { minimum: 1; multipleOf: 1 }>;

export default defineRoute<"todo/[id]", [TodoId]>(({ GET, PATCH, DELETE }) => [
  GET<{
    response: [200, "json", Todo];
  }>(async (ctx) => {
    ctx.body = ctx.state.todo;
  }),

  PATCH<{
    json: {
      title?: TodoTitle;
      completed?: boolean;
    };
    response: [200, "json", Todo];
  }>(async (ctx) => {
    const todo = ctx.state.todo;
    const { title, completed } = ctx.validated.json;

    const updated = updateTodo(todo.id, {
      ...(title ? { title } : {}),
      ...(completed ? { completed } : {}),
    });

    if (!updated) {
      throw new HTTPError([404, "Todo not found"]);
    }

    ctx.body = updated;
  }),

  DELETE<{
    response: [204];
  }>(async (ctx) => {
    deleteTodo(ctx.state.todo.id);
    ctx.status = 204;
  }),
]);
