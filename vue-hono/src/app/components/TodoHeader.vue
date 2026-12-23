<script setup lang="ts">
import { ref } from "vue";

const emit = defineEmits<{
  add: [title: string];
}>();

const title = ref("");

const handleSubmit = () => {
  const trimmed = title.value.trim();
  if (!trimmed) {
    return;
  }
  title.value = "";
  emit("add", trimmed);
};
</script>

<template>
  <header class="header">
    <h1>todos</h1>
    <form @submit.prevent="handleSubmit">
      <input
        v-model="title"
        class="new-todo"
        placeholder="What needs to be done?"
        aria-label="New todo"
        autocomplete="off"
        autofocus
      />
    </form>
  </header>
</template>
