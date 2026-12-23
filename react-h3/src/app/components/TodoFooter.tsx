import Link from "@/components/Link";
import type { TodoFilter } from "@/types/todo";

type TodoFooterProps = {
  active: number;
  completed: number;
  total: number;
  filter: TodoFilter | undefined;
  onClearCompleted: () => Promise<void>;
};

export default function TodoFooter({
  active,
  completed,
  total,
  filter,
  onClearCompleted,
}: TodoFooterProps) {
  if (total === 0) {
    return null;
  }

  return (
    <footer className="footer">
      <span className="todo-count">
        <strong>{active}</strong> {active === 1 ? "item" : "items"} left
      </span>
      <ul className="filters">
        <li>
          <Link
            to={["{filter}"]}
            className={filter === undefined ? "selected" : undefined}
          >
            All
          </Link>
        </li>
        <li>
          <Link
            to={["{filter}", "active"]}
            className={filter === "active" ? "selected" : undefined}
          >
            Active
          </Link>
        </li>
        <li>
          <Link
            to={["{filter}", "completed"]}
            className={filter === "completed" ? "selected" : undefined}
          >
            Completed
          </Link>
        </li>
      </ul>
      {completed > 0 ? (
        <button
          type="button"
          className="clear-completed"
          onClick={() => void onClearCompleted()}
        >
          Clear completed
        </button>
      ) : null}
    </footer>
  );
}
