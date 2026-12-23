<script lang="ts">
  import { useLoaderData, useParams } from "_/use";
  import SiteFooter from "@/components/SiteFooter.svelte";
  import TodoApp from "@/components/TodoApp.svelte";

  const data = useLoaderData<"{filter}">();
  const params = useParams<"{filter}">();
</script>

{#if data}
  <TodoApp {data} filter={params.filter} />
{/if}
<SiteFooter />
