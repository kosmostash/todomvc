import { For } from "solid-js";

import TodoItem from "@/components/TodoItem";
import type { Todo } from "@/types/todo";

type TodoListProps = {
  todos: Todo[];
  onToggle: (id: number, completed: boolean) => Promise<void>;
  onEdit: (id: number, title: string) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
};

export default function TodoList(props: TodoListProps) {
  return (
    <ul class="todo-list">
      <For each={props.todos} keyed={(todo) => todo.id}>
        {(todo) => (
          <TodoItem
            todo={todo()}
            onToggle={props.onToggle}
            onEdit={props.onEdit}
            onDelete={props.onDelete}
          />
        )}
      </For>
    </ul>
  );
}
