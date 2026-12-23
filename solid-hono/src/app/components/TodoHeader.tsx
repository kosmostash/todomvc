import type { JSX } from "@solidjs/web";
import { createSignal } from "solid-js";

type TodoHeaderProps = {
  onAdd: (title: string) => Promise<void>;
};

export default function TodoHeader(props: TodoHeaderProps) {
  const [title, setTitle] = createSignal("");

  const handleSubmit: JSX.EventHandler<
    HTMLFormElement,
    SubmitEvent
  > = async (event) => {
    event.preventDefault();
    const trimmed = title().trim();
    if (!trimmed) {
      return;
    }
    setTitle("");
    await props.onAdd(trimmed);
  };

  return (
    <header class="header">
      <h1>todos</h1>
      <form onSubmit={handleSubmit}>
        <input
          class="new-todo"
          placeholder="What needs to be done?"
          aria-label="New todo"
          autocomplete="off"
          autofocus
          value={title()}
          onInput={(event) => setTitle(event.currentTarget.value)}
        />
      </form>
    </header>
  );
}
