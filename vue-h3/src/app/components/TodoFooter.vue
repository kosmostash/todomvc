<script setup lang="ts">
import Link from "@/components/Link.vue";
import type { TodoFilter } from "@/types/todo";

defineProps<{
  active: number;
  completed: number;
  total: number;
  filter: TodoFilter | undefined;
  onClearCompleted: () => Promise<void>;
}>();
</script>

<template>
  <footer class="footer">
    <span class="todo-count">
      <strong>{{ active }}</strong> {{ active === 1 ? "item" : "items" }} left
    </span>
    <ul class="filters">
      <li>
        <Link :to="['{filter}']" :class="filter === undefined ? 'selected' : undefined">All</Link>
      </li>
      <li>
        <Link :to="['{filter}', 'active']" :class="filter === 'active' ? 'selected' : undefined">Active</Link>
      </li>
      <li>
        <Link :to="['{filter}', 'completed']" :class="filter === 'completed' ? 'selected' : undefined">Completed</Link>
      </li>
    </ul>
    <button
      v-if="completed > 0"
      type="button"
      class="clear-completed"
      @click="onClearCompleted"
    >
      Clear completed
    </button>
  </footer>
</template>
