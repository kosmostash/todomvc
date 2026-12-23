<script setup lang="ts">
import { ref } from "vue";

import fetchClients from "_/fetch";
import TodoFooter from "@/components/TodoFooter.vue";
import TodoHeader from "@/components/TodoHeader.vue";
import TodoList from "@/components/TodoList.vue";
import type { TodoFilter, TodoList as TodoListData } from "@/types/todo";

const props = defineProps<{
  data: TodoListData;
  filter: TodoFilter | undefined;
}>();

const list = ref(props.data);

const run = async (action: () => Promise<unknown>): Promise<void> => {
  try {
    await action();
  } catch (error) {
    console.error(error);
  } finally {
    try {
      const filter = props.filter;
      list.value = await fetchClients["todos/{filter}"].GET(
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
  void toggleAll((event.target as HTMLInputElement).checked);
};
</script>

<template>
  <section class="todoapp">
    <TodoHeader @add="addTodo" />
    <template v-if="list.total > 0">
      <section class="main">
        <input
          id="toggle-all"
          class="toggle-all"
          type="checkbox"
          :checked="list.active === 0"
          @change="handleToggleAll"
        />
        <label for="toggle-all">Mark all as complete</label>
        <TodoList
          :todos="list.todos"
          :on-toggle="toggleTodo"
          :on-edit="editTodo"
          :on-delete="deleteTodo"
        />
      </section>
      <TodoFooter
        :active="list.active"
        :completed="list.completed"
        :total="list.total"
        :filter="filter"
        :on-clear-completed="clearCompleted"
      />
    </template>
  </section>
</template>
