export type TodoFilter = "active" | "completed";

export type Todo = {
  id: number;
  title: string;
  completed: boolean;
};

export type TodoList = {
  todos: Todo[];
  total: number;
  active: number;
  completed: number;
};

export type TodoTitle = VRefine<
  string,
  {
    minLength: 1;
    maxLength: 500;
    pattern: "\\S";
  }
>;
