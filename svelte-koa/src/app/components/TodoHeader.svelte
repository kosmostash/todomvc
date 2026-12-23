<script lang="ts">
  let { onAdd }: { onAdd: (title: string) => Promise<void> } = $props();

  let title = $state("");
  let input = $state<HTMLInputElement | null>(null);

  $effect(() => {
    input?.focus();
  });

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      return;
    }
    title = "";
    void onAdd(trimmed);
  };
</script>

<header class="header">
  <h1>todos</h1>
  <form onsubmit={handleSubmit}>
    <input
      bind:this={input}
      bind:value={title}
      class="new-todo"
      placeholder="What needs to be done?"
      aria-label="New todo"
      autocomplete="off"
    />
  </form>
</header>
