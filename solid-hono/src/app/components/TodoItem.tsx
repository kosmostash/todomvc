import type { JSX } from "@solidjs/web";
import { createSignal, Show } from "solid-js";

import type { Todo } from "@/types/todo";

type TodoItemProps = {
  todo: Todo;
  onToggle: (id: number, completed: boolean) => Promise<void>;
  onEdit: (id: number, title: string) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
};

export default function TodoItem(props: TodoItemProps) {
  const [editing, setEditing] = createSignal(false);
  const [draft, setDraft] = createSignal(() => props.todo.title);
  let finishing = false;

  const startEditing = () => {
    finishing = false;
    setDraft(props.todo.title);
    setEditing(true);
  };

  const finishEditing = (save: boolean) => {
    if (finishing) {
      return;
    }

    finishing = true;
    setEditing(false);

    if (!save) {
      setDraft(props.todo.title);
      return;
    }

    const trimmed = draft().trim();

    if (trimmed === props.todo.title) {
      return;
    }

    if (!trimmed) {
      void props.onDelete(props.todo.id);
    } else {
      void props.onEdit(props.todo.id, trimmed);
    }
  };

  const handleKeyDown: JSX.EventHandler<HTMLInputElement, KeyboardEvent> = (
    event,
  ) => {
    if (event.key === "Enter") {
      event.preventDefault();
      finishEditing(true);
    } else if (event.key === "Escape") {
      event.preventDefault();
      finishEditing(false);
    }
  };

  const itemClass = () => {
    return (
      [props.todo.completed ? "completed" : "", editing() ? "editing" : ""]
        .filter(Boolean)
        .join(" ") || undefined
    );
  };

  return (
    <li class={itemClass()} data-testid="todo-item">
      <div class="view">
        <input
          class="toggle"
          type="checkbox"
          checked={props.todo.completed}
          aria-label={`Mark ${props.todo.title} as ${
            props.todo.completed ? "incomplete" : "complete"
          }`}
          onChange={(event) =>
            void props.onToggle(props.todo.id, event.currentTarget.checked)
          }
        />
        <label onDblClick={startEditing}>{props.todo.title}</label>
        <button
          type="button"
          class="destroy"
          aria-label={`Delete ${props.todo.title}`}
          onClick={() => void props.onDelete(props.todo.id)}
        />
      </div>
      <Show when={editing()}>
        <input
          class="edit"
          aria-label={`Edit ${props.todo.title}`}
          autofocus
          value={draft()}
          ref={(el) => {
            queueMicrotask(() => {
              el.focus();
              el.select();
            });
          }}
          onInput={(event) => setDraft(event.currentTarget.value)}
          onBlur={() => finishEditing(true)}
          onKeyDown={handleKeyDown}
        />
      </Show>
    </li>
  );
}
