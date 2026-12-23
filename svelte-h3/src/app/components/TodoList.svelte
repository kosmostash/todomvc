<script lang="ts">
  import TodoItem from "@/components/TodoItem.svelte";
  import type { Todo } from "@/types/todo";

  let {
    todos,
    onToggle,
    onEdit,
    onDelete,
  }: {
    todos: Todo[];
    onToggle: (id: number, completed: boolean) => Promise<void>;
    onEdit: (id: number, title: string) => Promise<void>;
    onDelete: (id: number) => Promise<void>;
  } = $props();
</script>

<ul class="todo-list">
  {#each todos as todo (todo.id)}
    <TodoItem {todo} {onToggle} {onEdit} {onDelete} />
  {/each}
</ul>
