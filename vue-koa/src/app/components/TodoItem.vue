<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";

import type { Todo } from "@/types/todo";

const props = defineProps<{
  todo: Todo;
  onToggle: (id: number, completed: boolean) => Promise<void>;
  onEdit: (id: number, title: string) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}>();

const editing = ref(false);
const draft = ref(props.todo.title);
const editInput = ref<HTMLInputElement | null>(null);
let finishing = false;

watch(
  () => props.todo.title,
  (title) => {
    if (!editing.value) {
      draft.value = title;
    }
  },
);

const startEditing = () => {
  finishing = false;
  draft.value = props.todo.title;
  editing.value = true;
  void nextTick(() => {
    editInput.value?.focus();
    editInput.value?.select();
  });
};

const finishEditing = (save: boolean) => {
  if (finishing) {
    return;
  }
  finishing = true;
  editing.value = false;

  if (!save) {
    draft.value = props.todo.title;
    return;
  }

  const trimmed = draft.value.trim();
  if (trimmed === props.todo.title) {
    return;
  }

  if (!trimmed) {
    void props.onDelete(props.todo.id);
  } else {
    void props.onEdit(props.todo.id, trimmed);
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
  void props.onToggle(
    props.todo.id,
    (event.target as HTMLInputElement).checked,
  );
};

const className = computed(() => {
  return (
    [
      props.todo.completed ? "completed" : "",
      editing.value ? "editing" : "",
    ]
      .filter(Boolean)
      .join(" ") || undefined
  );
});

const toggleLabel = computed(() => {
  return `Mark ${props.todo.title} as ${
    props.todo.completed ? "incomplete" : "complete"
  }`;
});
</script>

<template>
  <li :class="className" data-testid="todo-item">
    <div class="view">
      <input
        class="toggle"
        type="checkbox"
        :checked="todo.completed"
        :aria-label="toggleLabel"
        @change="handleToggle"
      />
      <label @dblclick="startEditing">{{ todo.title }}</label>
      <button
        type="button"
        class="destroy"
        :aria-label="`Delete ${todo.title}`"
        @click="onDelete(todo.id)"
      />
    </div>
    <input
      v-if="editing"
      ref="editInput"
      v-model="draft"
      class="edit"
      :aria-label="`Edit ${todo.title}`"
      @blur="finishEditing(true)"
      @keydown="handleKeyDown"
    />
  </li>
</template>
