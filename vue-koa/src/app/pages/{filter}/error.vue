<script setup lang="ts">
const props = defineProps<{
  kind: "http" | "fetch" | "validation";
  error: { message: string };
  reset?: () => void;
  params?: Record<string, unknown>;
  query?: Record<string, unknown>;
}>();
</script>

<template>
  <main class="message-page">
    <p class="message-code">{{ props.kind === "validation" ? "404" : "Oops" }}</p>
    <h1>{{ props.kind === "validation" ? "Page not found" : "Something went wrong" }}</h1>
    <p class="message-text">
      {{ props.kind === "validation" ? "That filter isn't part of the list." : props.error.message }}
    </p>
    <a class="message-link" href="/">← Back to todos</a>
  </main>
</template>
