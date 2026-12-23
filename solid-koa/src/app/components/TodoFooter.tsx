import { Show } from "solid-js";

import Link from "@/components/Link";
import type { TodoFilter } from "@/types/todo";

type TodoFooterProps = {
  active: number;
  completed: number;
  total: number;
  filter: TodoFilter | undefined;
  onClearCompleted: () => Promise<void>;
};

export default function TodoFooter(props: TodoFooterProps) {
  return (
    <footer class="footer">
      <span class="todo-count">
        <strong>{props.active}</strong>{" "}
        {props.active === 1 ? "item" : "items"}{" "}
        left
      </span>
      <ul class="filters">
        <li>
          <Link
            to={["{filter}"]}
            class={props.filter === undefined ? "selected" : undefined}
          >
            All
          </Link>
        </li>
        <li>
          <Link
            to={["{filter}", "active"]}
            class={props.filter === "active" ? "selected" : undefined}
          >
            Active
          </Link>
        </li>
        <li>
          <Link
            to={["{filter}", "completed"]}
            class={props.filter === "completed" ? "selected" : undefined}
          >
            Completed
          </Link>
        </li>
      </ul>
      <Show when={props.completed > 0}>
        <button
          type="button"
          class="clear-completed"
          onClick={() => void props.onClearCompleted()}
        >
          Clear completed
        </button>
      </Show>
    </footer>
  );
}
