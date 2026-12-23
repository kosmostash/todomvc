import { defineRoute, HTTPError } from "_/api";
import { clearCompleted, createTodo, listTodos, setAllCompleted } from "@/db";
import type { Todo, TodoFilter, TodoList, TodoTitle } from "@/types/todo";

export default defineRoute<"todos/{filter}", [TodoFilter]>(
  ({ GET, POST, PATCH, DELETE }) => [
    GET<{
      response: [200, "json", TodoList];
    }>(async (ctx) => {
      const { filter } = ctx.validated.params;
      return ctx.json(listTodos(filter));
    }),

    POST<{
      json: { title: TodoTitle };
      response: [201, "json", Todo];
    }>(async (ctx) => {
      const { title } = ctx.validated.json;
      return ctx.json(createTodo(title), 201);
    }),

    PATCH<{
      json: { completed: boolean };
      response: [200, "json", Todo[]];
    }>(async (ctx) => {
      const { completed } = ctx.validated.json;
      return ctx.json(setAllCompleted(completed));
    }),

    DELETE<{
      response: [204];
    }>(async (ctx) => {
      if (ctx.validated.params.filter !== "completed") {
        throw new HTTPError([404, "Not found"]);
      }
      clearCompleted();
      return ctx.body(null, 204);
    }),
  ],
);
