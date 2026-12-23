import { Loading, Show } from "solid-js";

import { useLoaderData, useParams } from "_/use";
import SiteFooter from "@/components/SiteFooter";
import TodoApp from "@/components/TodoApp";

export default function TodoPage() {
  const data = useLoaderData<"{filter}">();
  const params = useParams<"{filter}">();

  return (
    <>
      <Loading fallback={null}>
        <Show when={data()}>
          {(list) => <TodoApp data={list} filter={() => params.filter} />}
        </Show>
      </Loading>
      <SiteFooter />
    </>
  );
}
