import { defineRoute } from "_/pages";
import type { TodoFilter } from "@/types/todo";

export default defineRoute<"{filter}", [TodoFilter]>({
  load: "todos/{filter}",
});
