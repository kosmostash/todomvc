import { setResponseStatus } from "h3";

import { defineRoute, HTTPError } from "_/api";
import { clearCompleted, createTodo, listTodos, setAllCompleted } from "@/db";
import type { Todo, TodoFilter, TodoList, TodoTitle } from "@/types/todo";

export default defineRoute<"todos/{filter}", [TodoFilter]>(
  ({ GET, POST, PATCH, DELETE }) => [
    GET<{
      response: [200, "json", TodoList];
    }>(async (ctx) => {
      const { filter } = ctx.validated.params;
      return listTodos(filter);
    }),

    POST<{
      json: { title: TodoTitle };
      response: [201, "json", Todo];
    }>(async (ctx) => {
      const { title } = ctx.validated.json;
      const created = createTodo(title);
      setResponseStatus(ctx, 201);
      return created;
    }),

    PATCH<{
      json: { completed: boolean };
      response: [200, "json", Todo[]];
    }>(async (ctx) => {
      const { completed } = ctx.validated.json;
      return setAllCompleted(completed);
    }),

    DELETE<{
      response: [204];
    }>(async (ctx) => {
      if (ctx.validated.params.filter !== "completed") {
        throw new HTTPError([404, "Not found"]);
      }
      clearCompleted();
      return new Response(null, { status: 204 });
    }),
  ],
);
