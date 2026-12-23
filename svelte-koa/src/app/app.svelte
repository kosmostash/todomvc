<script lang="ts">
  import { AppProvider } from "_/app";
  import type { Snippet } from "svelte";

  import "@/styles/todomvc.css";

  let { children }: { children: Snippet } = $props();
</script>

<AppProvider>
  {@render children()}
</AppProvider>
