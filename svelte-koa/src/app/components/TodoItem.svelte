<script lang="ts">
  import { tick } from "svelte";

  import type { Todo } from "@/types/todo";

  let {
    todo,
    onToggle,
    onEdit,
    onDelete,
  }: {
    todo: Todo;
    onToggle: (id: number, completed: boolean) => Promise<void>;
    onEdit: (id: number, title: string) => Promise<void>;
    onDelete: (id: number) => Promise<void>;
  } = $props();

  let editing = $state(false);
  let draft = $state("");
  let editInput = $state<HTMLInputElement | null>(null);
  let finishing = false;

  const startEditing = async () => {
    finishing = false;
    draft = todo.title;
    editing = true;
    await tick();
    editInput?.focus();
    editInput?.select();
  };

  const finishEditing = (save: boolean) => {
    if (finishing) {
      return;
    }
    finishing = true;
    editing = false;

    if (!save) {
      draft = todo.title;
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

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter") {
      event.preventDefault();
      finishEditing(true);
    } else if (event.key === "Escape") {
      event.preventDefault();
      finishEditing(false);
    }
  };

  const handleToggle = (event: Event) => {
    void onToggle(todo.id, (event.currentTarget as HTMLInputElement).checked);
  };

  const className = $derived(
    [
      todo.completed ? "completed" : "",
      editing ? "editing" : "",
    ]
      .filter(Boolean)
      .join(" ") || undefined,
  );

  const toggleLabel = $derived(
    `Mark ${todo.title} as ${todo.completed ? "incomplete" : "complete"}`,
  );
</script>

<li class={className} data-testid="todo-item">
  <div class="view">
    <input
      id={`toggle-${todo.id}`}
      class="toggle"
      type="checkbox"
      checked={todo.completed}
      aria-label={toggleLabel}
      onchange={handleToggle}
    />
    <label for={`toggle-${todo.id}`} ondblclick={startEditing}>{todo.title}</label>
    <button
      type="button"
      class="destroy"
      aria-label={`Delete ${todo.title}`}
      onclick={() => void onDelete(todo.id)}
    ></button>
  </div>
  {#if editing}
    <input
      bind:this={editInput}
      bind:value={draft}
      class="edit"
      aria-label={`Edit ${todo.title}`}
      onblur={() => finishEditing(true)}
      onkeydown={handleKeyDown}
    />
  {/if}
</li>
