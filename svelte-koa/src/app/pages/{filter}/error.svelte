<script lang="ts">
  import type { PageErrorProps } from "kosmojs";

  let { kind, error }: PageErrorProps = $props();
</script>

<main class="message-page">
  <p class="message-code">{kind === "validation" ? "404" : "Oops"}</p>
  <h1>{kind === "validation" ? "Page not found" : "Something went wrong"}</h1>
  <p class="message-text">
    {kind === "validation"
      ? "That filter isn't part of the list."
      : error.message}
  </p>
  <a class="message-link" href="/">← Back to todos</a>
</main>
