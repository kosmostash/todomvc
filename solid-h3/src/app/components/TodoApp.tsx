import { type Accessor, Show, createSignal } from "solid-js";

import fetchClients from "_/fetch";
import TodoFooter from "@/components/TodoFooter";
import TodoHeader from "@/components/TodoHeader";
import TodoList from "@/components/TodoList";
import type { TodoFilter, TodoList as TodoListData } from "@/types/todo";

type TodoAppProps = {
  data: Accessor<TodoListData>;
  filter: () => TodoFilter | undefined;
};

export default function TodoApp(props: TodoAppProps) {
  const [list, setList] = createSignal(() => props.data());

  const run = async (action: () => Promise<unknown>): Promise<void> => {
    try {
      await action();
    } catch (error) {
      console.error(error);
    } finally {
      try {
        const filter = props.filter();
        setList(
          await fetchClients["todos/{filter}"].GET(
            filter === undefined ? undefined : [filter],
          ),
        );
      } catch (error) {
        console.error(error);
      }
    }
  };

  const addTodo = (title: string) => {
    return run(() =>
      fetchClients["todos/{filter}"].POST([], { json: { title } }),
    );
  };

  const toggleTodo = (id: number, completed: boolean) => {
    return run(() =>
      fetchClients["todo/[id]"].PATCH([id], { json: { completed } }),
    );
  };

  const editTodo = (id: number, title: string) => {
    return run(() =>
      fetchClients["todo/[id]"].PATCH([id], { json: { title } }),
    );
  };

  const deleteTodo = (id: number) => {
    return run(() => fetchClients["todo/[id]"].DELETE([id]));
  };

  const toggleAll = (completed: boolean) => {
    return run(() =>
      fetchClients["todos/{filter}"].PATCH([], { json: { completed } }),
    );
  };

  const clearCompleted = () => {
    return run(() => fetchClients["todos/{filter}"].DELETE(["completed"]));
  };

  return (
    <section class="todoapp">
      <TodoHeader onAdd={addTodo} />
      <Show when={list().total > 0}>
        <>
          <section class="main">
            <input
              id="toggle-all"
              class="toggle-all"
              type="checkbox"
              checked={list().active === 0}
              onChange={(event) =>
                void toggleAll(event.currentTarget.checked)
              }
            />
            <label for="toggle-all">Mark all as complete</label>
            <TodoList
              todos={list().todos}
              onToggle={toggleTodo}
              onEdit={editTodo}
              onDelete={deleteTodo}
            />
          </section>
          <TodoFooter
            active={list().active}
            completed={list().completed}
            total={list().total}
            filter={props.filter()}
            onClearCompleted={clearCompleted}
          />
        </>
      </Show>
    </section>
  );
}
