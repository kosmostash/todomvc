<script setup lang="ts">
import TodoItem from "@/components/TodoItem.vue";
import type { Todo } from "@/types/todo";

defineProps<{
  todos: Todo[];
  onToggle: (id: number, completed: boolean) => Promise<void>;
  onEdit: (id: number, title: string) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}>();
</script>

<template>
  <ul class="todo-list">
    <TodoItem
      v-for="todo in todos"
      :key="todo.id"
      :todo="todo"
      :on-toggle="onToggle"
      :on-edit="onEdit"
      :on-delete="onDelete"
    />
  </ul>
</template>
