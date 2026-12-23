import { useLoaderData, useParams } from "_/use";
import SiteFooter from "@/components/SiteFooter";
import TodoApp from "@/components/TodoApp";

export default function TodoPage() {
  const data = useLoaderData<"{filter}">();
  const params = useParams<"{filter}">();

  return (
    <>
      <TodoApp
        todos={data.todos}
        total={data.total}
        active={data.active}
        completed={data.completed}
        filter={params.filter}
      />
      <SiteFooter />
    </>
  );
}
