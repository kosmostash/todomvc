import { useRevalidator } from "react-router";

import fetchClients from "_/fetch";
import TodoFooter from "@/components/TodoFooter";
import TodoHeader from "@/components/TodoHeader";
import TodoList from "@/components/TodoList";
import type { Todo, TodoFilter } from "@/types/todo";

type TodoAppProps = {
  todos: Todo[];
  total: number;
  active: number;
  completed: number;
  filter: TodoFilter | undefined;
};

export default function TodoApp({
  todos,
  total,
  active,
  completed,
  filter,
}: TodoAppProps) {
  const revalidator = useRevalidator();

  const run = async (action: () => Promise<unknown>): Promise<void> => {
    try {
      await action();
    } catch (error) {
      console.error(error);
    } finally {
      revalidator.revalidate();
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

  const toggleAll = (isCompleted: boolean) => {
    return run(() =>
      fetchClients["todos/{filter}"].PATCH([], {
        json: { completed: isCompleted },
      }),
    );
  };

  const clearCompleted = () => {
    return run(() => fetchClients["todos/{filter}"].DELETE(["completed"]));
  };

  const hasTodos = total > 0;

  return (
    <section className="todoapp">
      <TodoHeader onAdd={addTodo} />
      {hasTodos ? (
        <>
          <section className="main">
            <input
              id="toggle-all"
              className="toggle-all"
              type="checkbox"
              checked={active === 0}
              onChange={(event) => void toggleAll(event.target.checked)}
            />
            <label htmlFor="toggle-all">Mark all as complete</label>
            <TodoList
              todos={todos}
              onToggle={toggleTodo}
              onEdit={editTodo}
              onDelete={deleteTodo}
            />
          </section>
          <TodoFooter
            active={active}
            completed={completed}
            total={total}
            filter={filter}
            onClearCompleted={clearCompleted}
          />
        </>
      ) : null}
    </section>
  );
}
