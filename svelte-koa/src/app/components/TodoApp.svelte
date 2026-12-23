<script lang="ts">
  import fetchClients from "_/fetch";
  import TodoFooter from "@/components/TodoFooter.svelte";
  import TodoHeader from "@/components/TodoHeader.svelte";
  import TodoList from "@/components/TodoList.svelte";
  import type { TodoFilter, TodoList as TodoListData } from "@/types/todo";

  let {
    data,
    filter,
  }: {
    data: TodoListData;
    filter: TodoFilter | undefined;
  } = $props();

  let updated = $state.raw<TodoListData | undefined>(undefined);
  const list = $derived(updated ?? data);

  const run = async (action: () => Promise<unknown>): Promise<void> => {
    try {
      await action();
    } catch (error) {
      console.error(error);
    } finally {
      try {
        updated = await fetchClients["todos/{filter}"].GET(
          filter === undefined ? undefined : [filter],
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

  const handleToggleAll = (event: Event) => {
    void toggleAll((event.currentTarget as HTMLInputElement).checked);
  };
</script>

<section class="todoapp">
  <TodoHeader onAdd={addTodo} />
  {#if list.total > 0}
    <section class="main">
      <input
        id="toggle-all"
        class="toggle-all"
        type="checkbox"
        checked={list.active === 0}
        onchange={handleToggleAll}
      />
      <label for="toggle-all">Mark all as complete</label>
      <TodoList
        todos={list.todos}
        onToggle={toggleTodo}
        onEdit={editTodo}
        onDelete={deleteTodo}
      />
    </section>
    <TodoFooter
      active={list.active}
      completed={list.completed}
      total={list.total}
      {filter}
      onClearCompleted={clearCompleted}
    />
  {/if}
</section>
