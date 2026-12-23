<script lang="ts">
  import Link from "@/components/Link.svelte";
  import type { TodoFilter } from "@/types/todo";

  let {
    active,
    completed,
    filter,
    onClearCompleted,
  }: {
    active: number;
    completed: number;
    total: number;
    filter: TodoFilter | undefined;
    onClearCompleted: () => Promise<void>;
  } = $props();
</script>

<footer class="footer">
  <span class="todo-count">
    <strong>{active}</strong> {active === 1 ? "item" : "items"} left
  </span>
  <ul class="filters">
    <li>
      <Link to={["{filter}"]} class={filter === undefined ? "selected" : undefined}>All</Link>
    </li>
    <li>
      <Link to={["{filter}", "active"]} class={filter === "active" ? "selected" : undefined}>Active</Link>
    </li>
    <li>
      <Link to={["{filter}", "completed"]} class={filter === "completed" ? "selected" : undefined}>Completed</Link>
    </li>
  </ul>
  {#if completed > 0}
    <button
      type="button"
      class="clear-completed"
      onclick={() => void onClearCompleted()}
    >
      Clear completed
    </button>
  {/if}
</footer>
