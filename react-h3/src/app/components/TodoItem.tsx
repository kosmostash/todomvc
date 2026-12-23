import { type KeyboardEvent, useEffect, useRef, useState } from "react";

import type { Todo } from "@/types/todo";

type TodoItemProps = {
  todo: Todo;
  onToggle: (id: number, completed: boolean) => Promise<void>;
  onEdit: (id: number, title: string) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
};

export default function TodoItem({
  todo,
  onToggle,
  onEdit,
  onDelete,
}: TodoItemProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(todo.title);
  const finishingRef = useRef(false);

  useEffect(() => {
    if (!editing) {
      setDraft(todo.title);
    }
  }, [todo.title, editing]);

  const startEditing = () => {
    finishingRef.current = false;
    setDraft(todo.title);
    setEditing(true);
  };

  const finishEditing = (save: boolean) => {
    if (finishingRef.current) {
      return;
    }

    finishingRef.current = true;
    setEditing(false);

    if (!save) {
      setDraft(todo.title);
      return;
    }

    const trimmed = draft.trim();

    if (trimmed === todo.title) {
      return;
    }

    if (!trimmed) {
      void onDelete(todo.id);
    } else {
      void onEdit(todo.id, trimmed);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      finishEditing(true);
    } else if (event.key === "Escape") {
      event.preventDefault();
      finishEditing(false);
    }
  };

  const className = [
    todo.completed ? "completed" : "",
    editing ? "editing" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <li className={className || undefined} data-testid="todo-item">
      <div className="view">
        <input
          className="toggle"
          type="checkbox"
          checked={todo.completed}
          aria-label={`Mark ${todo.title} as ${todo.completed ? "incomplete" : "complete"}`}
          onChange={(event) => void onToggle(todo.id, event.target.checked)}
        />
        <label onDoubleClick={startEditing}>{todo.title}</label>
        <button
          type="button"
          className="destroy"
          aria-label={`Delete ${todo.title}`}
          onClick={() => void onDelete(todo.id)}
        />
      </div>
      {editing ? (
        <input
          className="edit"
          aria-label={`Edit ${todo.title}`}
          autoFocus
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={() => finishEditing(true)}
          onKeyDown={handleKeyDown}
        />
      ) : null}
    </li>
  );
}
