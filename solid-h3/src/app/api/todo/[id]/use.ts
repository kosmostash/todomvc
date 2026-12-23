import { HTTPError, use } from "_/api";
import { getTodo } from "@/db";
import type { Todo } from "@/types/todo";

export type UseT = {
  todo: Todo;
};

export default [
  use<UseT>(async (ctx, next) => {
    const { id } = ctx.validated.params;

    // Number() is for typing only: validated params in middleware are typed as raw params,
    // though validation has already run and coerced the value.
    const todo = getTodo(Number(id));

    if (!todo) {
      throw new HTTPError([404, "Todo not found"]);
    }

    ctx.context.todo = todo;
    return next();
  }),
];
